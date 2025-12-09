chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "getProblemData") {
    const titleElement = document.querySelector(
      "a.no-underline.truncate.cursor-text"
    );

    if (titleElement) {
      const problemTitle = titleElement.innerText;
      console.log("Problem title:", problemTitle); 
      sendResponse({ title: problemTitle });
    } else {
      sendResponse({ title: "Could not find problem title" });
    }
  }
  return true; 
});