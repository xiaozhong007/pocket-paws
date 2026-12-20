const demo = document.querySelector("#demo");

function setupWakeDemo(demo) {
  const video = demo.querySelector("video");
  const screen = demo.querySelector(".screen");
  const button = demo.querySelector(".wake-screen-button");
  const status = demo.querySelector('[role="status"]');
  const dialog = document.querySelector(".narrated-dialog");
  const narratedVideo = dialog.querySelector("video");
  const states = Object.freeze({
    asleep: "asleep",
    starting: "starting",
    playing: "playing",
    settled: "settled",
    error: "error"
  });

  function restoreWakeButton() {
    demo.dataset.state = states.error;
    status.textContent = "The demo could not load. Tap to try again or watch the narrated version.";
    button.focus({ preventScroll: true });
  }

  function wake(event) {
    event.preventDefault();
    const state = demo.dataset.state;
    if (state === states.starting || state === states.playing) return;
    demo.scrollIntoView({ block: "nearest", behavior: "instant" });
    screen.focus({ preventScroll: true });
    status.textContent = "";
    demo.dataset.state = states.starting;
    video.currentTime = 0;
    video.play().catch(restoreWakeButton);
  }

  function showLockScreen() {
    demo.dataset.state = states.playing;
    status.textContent = "The iPhone wakes. Marmalade peeks up, hops, and places both paws on the ledge.";
  }

  function showApprovedPortrait() {
    demo.dataset.state = states.settled;
    status.textContent = "Marmalade settles on the approved portrait. The iPhone is still locked.";
  }

  function narrate(event) {
    if (!dialog.showModal) return;
    event.preventDefault();
    dialog.showModal();
    narratedVideo.currentTime = 0;
    narratedVideo.play().catch(() => narratedVideo.focus());
  }

  button.hidden = false;
  demo.querySelector(".wake-replay").hidden = false;
  video.addEventListener("playing", showLockScreen);
  video.addEventListener("ended", showApprovedPortrait);
  dialog.addEventListener("close", () => narratedVideo.pause());
  document.querySelectorAll("[data-wake]").forEach((control) => control.addEventListener("click", wake));
  document.querySelector("[data-narrated]").addEventListener("click", narrate);
}

if (demo?.hasAttribute("data-wake-demo")) {
  setupWakeDemo(demo);
} else if (demo) {
  const video = demo.querySelector("video");
  const poster = demo.querySelector(".poster");
  const screenPlay = demo.querySelector(".screen-play");
  const frameTools = demo.querySelector(".frame-tools");
  const caption = demo.querySelector("figcaption");

  function showPoster() {
    video.hidden = true;
    demo.classList.remove("playing");
  }

  function playDemo(event) {
    event.preventDefault();
    demo.scrollIntoView({ block: "nearest" });
    video.hidden = false;
    demo.classList.add("playing");
    video.currentTime = 0;
    video.focus({ preventScroll: true });
    video.play().catch(() => {
      if (video.error) {
        showPoster();
        screenPlay.focus();
        caption.textContent = "The video could not load. Press play to try again.";
      }
    });
  }

  function selectFrame(event) {
    const button = event.currentTarget;
    video.pause();
    showPoster();
    poster.src = button.dataset.frame;
    poster.alt = button.dataset.alt;
    caption.textContent = button.dataset.caption;
    frameTools.querySelector("[aria-pressed='true']").setAttribute("aria-pressed", "false");
    button.setAttribute("aria-pressed", "true");
  }

  screenPlay.hidden = false;
  document.querySelectorAll("[data-play]").forEach((button) => button.addEventListener("click", playDemo));
  if (frameTools) {
    frameTools.hidden = false;
    frameTools.querySelectorAll("button").forEach((button) => button.addEventListener("click", selectFrame));
  }
}
