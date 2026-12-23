// Prints another page of this site without leaving the current one, through a hidden frame.
export function printPage(href: string) {
  document.getElementById("print-frame")?.remove();
  const frame = document.createElement("iframe");
  frame.id = "print-frame";
  frame.src = href;
  frame.tabIndex = -1;
  frame.ariaHidden = "true";
  frame.style.cssText = "position:fixed;width:0;height:0;border:0;visibility:hidden";
  frame.onload = async () => {
    const page = frame.contentWindow;
    if (!page) return;
    await page.document.fonts.ready;
    page.onafterprint = () => frame.remove();
    page.focus();
    page.print();
  };
  document.body.append(frame);
}
