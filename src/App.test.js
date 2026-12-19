import React from "react";
import { createRoot } from "react-dom/client";
import { act } from "react-dom/test-utils";
import App from "./App";

let container = null;
let root = null;

beforeEach(() => {
  localStorage.clear();
  container = document.createElement("div");
  document.body.appendChild(container);
  root = createRoot(container);
});

afterEach(async () => {
  await act(async () => {
    root.unmount();
  });
  container.remove();
  container = null;
});

test("initializes day count to 1 in local fallback mode when Firebase is not configured", async () => {
  await act(async () => {
    root.render(<App />);
  });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 20));
  });

  expect(container.textContent).toContain("Current day count: 1");
  expect(container.textContent).toContain("Storage: Local Storage");
});

test("increments day count when stored date is earlier than today and resets to 1", async () => {
  localStorage.setItem(
    "dayCounter_local",
    JSON.stringify({ count: 5, lastDate: "2020-01-01" })
  );

  await act(async () => {
    root.render(<App />);
  });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 20));
  });

  expect(container.textContent).toContain("Current day count: 6");

  const resetBtn = container.querySelector("button");
  await act(async () => {
    resetBtn.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
  await act(async () => {
    await new Promise((r) => setTimeout(r, 20));
  });

  expect(container.textContent).toContain("Current day count: 1");
});
