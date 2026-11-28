export default defineBackground(() => {
  console.log("[Bhasha-Form] Background service worker started", {
    id: browser.runtime.id,
  });

  let creatingOffscreen: Promise<void> | null = null;

  async function ensureOffscreenDocument(): Promise<void> {
    if (creatingOffscreen) {
      await creatingOffscreen;
      return;
    }

    creatingOffscreen = (async () => {
      const contexts = await chrome.runtime.getContexts({
        contextTypes: [chrome.runtime.ContextType.OFFSCREEN_DOCUMENT],
      });

      if (contexts.length > 0) return;

      await chrome.offscreen.createDocument({
        url: "offscreen.html",
        reasons: [chrome.offscreen.Reason.USER_MEDIA],
        justification:
          "Capture microphone audio locally for voice-assisted form filling.",
      });
    })();

    try {
      await creatingOffscreen;
    } finally {
      creatingOffscreen = null;
    }
  }

  function sendToOffscreen(message: object) {
    return chrome.runtime.sendMessage({
      target: "offscreen",
      ...message,
    });
  }

  async function startRecording(tabId: number) {
    await ensureOffscreenDocument();
    return sendToOffscreen({ action: "start-recording", tabId });
  }

  function stopRecording() {
    return sendToOffscreen({ action: "stop-recording" });
  }

  async function translate(tabId: number, text: string, language?: string) {
    await ensureOffscreenDocument();
    return sendToOffscreen({ action: "translate", tabId, text, language });
  }

  function openPermissionTab(tabId: number) {
    return chrome.tabs.create({
      url: `${chrome.runtime.getURL("/mic-permission.html")}?tabId=${tabId}`,
      active: true,
    });
  }

  // Never leave the microphone on for a page the user has left.
  // The offscreen document releases the mic only if that tab was recording.
  function releaseTab(tabId: number) {
    return sendToOffscreen({ action: "release-tab", tabId }).catch(() => {});
  }

  chrome.tabs.onRemoved.addListener((tabId) => {
    void releaseTab(tabId);
  });

  chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
    if (changeInfo.status === "loading") void releaseTab(tabId);
  });

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    // Forward offscreen updates (levels, progress, transcripts) to the form tab.
    if (message.source === "offscreen") {
      const tabId = message.tabId;

      if (Number.isSafeInteger(tabId)) {
        const { source, target, ...rest } = message;

        chrome.tabs.sendMessage(tabId, {
          source: "background",
          ...rest,
        }).catch(() => {
          // The original form tab may have been closed.
        });
      }

      return;
    }

    if (message.target !== "background") return;

    // Start recording straight away. Only ask for permission when Chrome
    // actually refuses, so repeat uses never reopen the setup tab.
    if (message.action === "start-recording") {
      const formTabId = sender.tab?.id;

      if (formTabId == null) {
        sendResponse({
          success: false,
          error: "Could not identify the form tab.",
        });
        return;
      }

      (async () => {
        const result = await startRecording(formTabId);

        if (result?.success) {
          sendResponse({ success: true });
          return;
        }

        if (result?.permissionDenied) {
          await openPermissionTab(formTabId);
          sendResponse({ success: false, needsPermission: true });
          return;
        }

        sendResponse({
          success: false,
          error: result?.error ?? "Could not start recording.",
        });
      })().catch((error) => {
        sendResponse({ success: false, error: String(error) });
      });

      return true;
    }

    // The permission tab succeeded, so start recording for the form tab.
    if (message.action === "microphone-permission-granted") {
      const formTabId = Number(message.tabId);

      if (!Number.isSafeInteger(formTabId) || formTabId < 0) {
        sendResponse({ success: false, error: "Invalid form tab." });
        return;
      }

      const permissionTabId = sender.tab?.id;

      (async () => {
        const result = await startRecording(formTabId);

        await chrome.tabs.sendMessage(formTabId, {
          source: "background",
          action: "recording-start-result",
          success: result?.success === true,
          error: result?.error,
        }).catch(() => {
          // The form tab may have been closed.
        });

        sendResponse(result);

        // Hand the user back to the form they were filling.
        if (permissionTabId != null) {
          await chrome.tabs.update(formTabId, { active: true }).catch(() => {});
          await chrome.tabs.remove(permissionTabId).catch(() => {});
        }
      })().catch((error) => {
        sendResponse({ success: false, error: String(error) });
      });

      return true;
    }

    if (message.action === "stop-recording") {
      stopRecording()
        .then(sendResponse)
        // No offscreen document means nothing is recording.
        .catch(() => sendResponse({ success: true }));

      return true;
    }

    if (message.action === "translate") {
      const formTabId = sender.tab?.id;

      if (formTabId == null) {
        sendResponse({
          success: false,
          error: "Could not identify the form tab.",
        });
        return;
      }

      if (typeof message.text !== "string" || !message.text.trim()) {
        sendResponse({ success: false, error: "No answer to translate." });
        return;
      }

      translate(formTabId, message.text, message.language)
        .then(sendResponse)
        .catch((error) => sendResponse({ success: false, error: String(error) }));

      return true;
    }
  });
});
