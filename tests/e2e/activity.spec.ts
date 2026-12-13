import { ACTIVITY_CHANNEL_PAGE_SIZE } from "@vaskel/contracts/activity";
import { DirectoryOutcomeSchema } from "@vaskel/contracts/resources";
import { test, expect, roomPath, apiPath } from "@tests/e2e/fixtures";
import { deferred, fulfillHeld, inboxFrames } from "@tests/e2e/helpers";

test("a channel moving onto the next activity page keeps receiving unread badges", async ({
  app,
  page,
}) => {
  const rooms = [app.circle];
  for (let i = 1; i <= ACTIVITY_CHANNEL_PAGE_SIZE; i++)
    rooms.push(await app.room(`Room ${i}`));
  rooms.sort((a, b) => a.channelId.localeCompare(b.channelId));
  const displaced = rooms[ACTIVITY_CHANNEL_PAGE_SIZE - 1]!;
  const frames = inboxFrames(page);
  await app.open(page, app.member, roomPath(rooms[0]!));
  await expect
    .poll(() => frames.some((frame) => frame.type === "ready"))
    .toBe(true);
  const more = page.getByRole("button", { name: "Check more room statuses" });
  await more.click();
  await expect(more).toHaveCount(0);

  // Inserting before the first page's boundary moves its last room onto page two.
  const directory = DirectoryOutcomeSchema.parse(
    (await app.request(app.owner, apiPath(app.circle))).result,
  );
  if (directory.kind !== "directory") throw new Error(directory.kind);
  await app.request(app.owner, `/api/servers/${app.circle.owner.id}/channels`, {
    channelId: "00000000-0000-4000-8000-000000000000",
    name: "First by ID",
    private: false,
    expectedVersion: directory.version,
  });
  await app.sendReceipt(
    app.owner,
    displaced,
    `Hello [](/mentions/${app.member.profile.userId})`,
  );
  await expect(
    page.locator(
      `[data-unread][href*="${displaced.channelId}"] [aria-label*="mention"]`,
    ),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Check (more|earlier) room statuses/ }),
  ).toHaveCount(0);
});

test("a delayed activity response cannot revive mentions cleared by another device", async ({
  app,
  page,
}) => {
  const room = await app.room("Mention ordering");
  const frames = inboxFrames(page);
  await app.open(page, app.member, roomPath(app.circle));
  await expect
    .poll(() => frames.some((frame) => frame.type === "ready"))
    .toBe(true);
  // Establish a positive badge through an authoritative summary before holding
  // its next refresh. New inbox references themselves never predict counts.
  await app.send(
    app.owner,
    room,
    `Hello [](/mentions/${app.member.profile.userId}) one`,
  );
  await expect(
    page.locator(
      `[data-unread][href*="${room.channelId}"] [aria-label*="mention"]`,
    ),
  ).toBeVisible();
  const captured = deferred();
  const release = deferred();
  let held = false;
  let released = false;
  await page.route("**/api/account/activity*", async (route) => {
    if (held) return route.continue();
    held = true;
    const response = await route.fetch();
    captured.resolve();
    await release.promise;
    await fulfillHeld(route, response);
    released = true;
  });
  try {
    const latest = await app.send(
      app.owner,
      room,
      `Hello [](/mentions/${app.member.profile.userId}) two`,
    );
    await captured.promise;
    await expect(
      page.locator(
        `[data-unread][href*="${room.channelId}"] [aria-label*="mention"]`,
      ),
    ).toBeVisible();
    await app.request(app.member, `${apiPath(room)}/read`, {
      channelId: room.channelId,
      sequence: latest.createdSequence,
    });
    await expect(
      page.locator(`[data-unread][href*="${room.channelId}"]`),
    ).toHaveCount(0);
    release.resolve();
    await expect.poll(() => released).toBe(true);
    await expect(
      page.locator(`[data-unread][href*="${room.channelId}"]`),
    ).toHaveCount(0);
    expect((await app.snapshot(app.member, room)).readSequence).toBe(
      latest.createdSequence,
    );
  } finally {
    release.resolve();
  }
});
