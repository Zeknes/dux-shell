import assert from "node:assert/strict";
import test from "node:test";
import { loadScript } from "./qml-script.mjs";

const transitions = loadScript(new URL("../Common/WallpaperTransitions.js", import.meta.url));

test("canCommitTransition commits once and refuses a second pass after finishTransition clears state", () => {
    const active = {
        effectActive: true,
        transitioning: false,
        delayRunning: false,
        nextSource: "file:///pics/a.jpg",
        currentSource: "file:///pics/a.jpg",
        currentReady: true
    };
    assert.equal(transitions.canCommitTransition(active), true);
    assert.equal(transitions.canCommitTransition({ ...active, effectActive: false }), false);
    assert.equal(transitions.canCommitTransition({ ...active, nextSource: "" }), false);
    assert.equal(transitions.canCommitTransition({ ...active, transitioning: true }), false);
    assert.equal(transitions.canCommitTransition({ ...active, delayRunning: true }), false);
    assert.equal(transitions.canCommitTransition({ ...active, currentReady: false }), false);
    assert.equal(transitions.canCommitTransition({ ...active, currentSource: "file:///pics/old.jpg" }), false);
});

test("freezeCompletionAction preserves an in-flight next wallpaper load and defers during active transitions", () => {
    const idle = {
        positionFreezeRunning: false,
        livePositionActive: false,
        transitioning: false,
        effectActive: false,
        nextSource: ""
    };
    assert.equal(transitions.freezeCompletionAction(idle), "freeze_and_finalize");
    assert.equal(transitions.freezeCompletionAction({ ...idle, nextSource: "file:///pics/b.jpg" }), "freeze_only");
    assert.equal(transitions.freezeCompletionAction({ ...idle, effectActive: true, nextSource: "file:///pics/b.jpg" }), "defer");
    assert.equal(transitions.freezeCompletionAction({ ...idle, transitioning: true }), "defer");
    assert.equal(transitions.freezeCompletionAction({ ...idle, positionFreezeRunning: true }), "defer");
    assert.equal(transitions.freezeCompletionAction({ ...idle, livePositionActive: true }), "defer");
});

test("nextPendingSource drops a queued wallpaper that matches the active source", () => {
    assert.equal(transitions.nextPendingSource("file:///pics/b.jpg", "file:///pics/a.jpg"), "file:///pics/b.jpg");
    assert.equal(transitions.nextPendingSource("file:///pics/a.jpg", "file:///pics/a.jpg"), "");
    assert.equal(transitions.nextPendingSource("", "file:///pics/a.jpg"), "");
});
