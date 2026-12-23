// @vitest-environment happy-dom

import { act, type ReactNode } from "react";
// @ts-expect-error This package does not ship @types/react-dom; the test only
// needs createRoot's render/unmount surface.
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it } from "vitest";
import { EditorView } from "./EditorView";

type Root = {
	render(children: ReactNode): void;
	unmount(): void;
};

const roots: Root[] = [];
const noop = () => {};

(
	globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }
).IS_REACT_ACT_ENVIRONMENT = true;

afterEach(() => {
	act(() => {
		for (const root of roots) root.unmount();
	});
	roots.length = 0;
	document.body.replaceChildren();
});

describe("code block language picker", () => {
	it("labels a yaml fence as YAML in the picker trigger", async () => {
		await render(
			<EditorView
				path="note.md"
				initialMarkdown={["```yaml", "key: value", "```"].join("\n")}
				editable={false}
				onLocalChange={noop}
				onSave={noop}
				onOpenExternalLink={noop}
				onOpenWikiLink={noop}
			/>,
		);

		const trigger = document.querySelector(
			'button[aria-label="Code block language"]',
		);
		expect(trigger?.textContent).toBe("YAML");
	});
});

async function render(children: ReactNode) {
	const container = document.createElement("div");
	document.body.append(container);
	const root = createRoot(container);
	roots.push(root);
	await act(async () => root.render(children));
}
