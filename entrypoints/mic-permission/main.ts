
const button = document.getElementById(
  "enable-mic",
) as HTMLButtonElement | null;

const status = document.getElementById("status");

const params = new URLSearchParams(window.location.search);
const formTabId = Number(params.get("tabId"));

let isRequesting = false;

function updateStatus(message: string) {
  if (status) status.textContent = message;
}

function notifyBackground(success: boolean, error?: string) {
  return chrome.runtime.sendMessage({
    target: "background",
    action: "microphone-permission-granted",
    tabId: formTabId,
    success,
    error,
  });
}

async function enableMicrophone() {
  if (isRequesting) return;

  if (!Number.isInteger(formTabId) || formTabId < 0) {
    updateStatus("Could not identify the original form tab.");
    return;
  }

  isRequesting = true;

  if (button) button.disabled = true;
  updateStatus("Waiting for Chrome microphone permission...");

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: true,
    });

    // This temporary stream is only used to obtain permission.
    // The actual recording will happen in the offscreen document.
    stream.getTracks().forEach((track) => track.stop());

    updateStatus("Permission granted. Returning to your form...");

    // This tab is closed by the background once recording starts.
    await notifyBackground(true).catch(() => {});
  } catch (error) {
    console.error("[Bhasha-Form] Microphone permission error:", error);

    const message =
      error instanceof Error
        ? `${error.name}: ${error.message}`
        : String(error);

    updateStatus(
      "Microphone permission was not granted. Please allow access and try again.",
    );

    await notifyBackground(false, message).catch(() => {});

    isRequesting = false;
    if (button) button.disabled = false;
  }
}

button?.addEventListener("click", enableMicrophone);

// If permission was already granted previously, we don't need
// to ask the user to grant it again.
async function checkExistingPermission() {
  try {
    const permission = await navigator.permissions.query({
      name: "microphone" as PermissionName,
    });

    if (permission.state === "granted") {
      updateStatus("Microphone permission already granted.");
      await notifyBackground(true).catch(() => {});
    }
  } catch {
    // Some browser versions may not support this permission query.
    // The user can still grant access using the button.
  }
}

void checkExistingPermission();
