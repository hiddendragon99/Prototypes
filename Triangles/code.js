"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
figma.showUI(__html__);
figma.ui.resize(500, 500);
function isButtonName(name) {
    return name.toLowerCase().includes('button');
}
function addButtonName(names, name) {
    if (isButtonName(name)) {
        names.add(name);
    }
}
function getButtonNamesInDocument() {
    return __awaiter(this, void 0, void 0, function* () {
        // Ensure all pages are loaded before accessing their nodes.
        yield figma.loadAllPagesAsync();
        const names = new Set();
        for (const page of figma.root.children) {
            // Add nodes that have "button" in their own name.
            const nodeMatches = page.findAll((node) => { var _a; return isButtonName((_a = node.name) !== null && _a !== void 0 ? _a : ''); });
            for (const match of nodeMatches) {
                addButtonName(names, match.name);
            }
            // For instances, resolve the main component asynchronously.
            const instances = page.findAll((node) => node.type === 'INSTANCE');
            for (const instance of instances) {
                try {
                    const main = yield instance.getMainComponentAsync();
                    if (main) {
                        // Prefer the instance name (user-facing), but fall back to the component name.
                        addButtonName(names, instance.name);
                        addButtonName(names, main.name);
                    }
                }
                catch (_a) {
                    // Ignore instances that can't resolve their main component.
                }
            }
        }
        return [...names];
    });
}
figma.ui.onmessage = (msg) => __awaiter(void 0, void 0, void 0, function* () {
    if (msg.type === 'count-buttons') {
        const names = yield getButtonNamesInDocument();
        figma.ui.postMessage({ type: 'buttons-count', count: names.length, names });
    }
});
