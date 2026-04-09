figma.showUI(__html__);
figma.ui.resize(500, 500);

function isButtonName(name: string): boolean {
  return name.toLowerCase().includes('button');
}

function addButtonName(names: Set<string>, name: string) {
  if (isButtonName(name)) {
    names.add(name);
  }
}

async function getButtonNamesInDocument(): Promise<string[]> {
  // Ensure all pages are loaded before accessing their nodes.
  await figma.loadAllPagesAsync();

  const names = new Set<string>();

  for (const page of figma.root.children) {
    // Add nodes that have "button" in their own name.
    const nodeMatches = page.findAll((node) => isButtonName(node.name ?? ''));
    for (const match of nodeMatches) {
      addButtonName(names, match.name);
    }

    // For instances, resolve the main component asynchronously.
    const instances = page.findAll((node) => node.type === 'INSTANCE') as InstanceNode[];
    for (const instance of instances) {
      try {
        const main = await instance.getMainComponentAsync();
        if (main) {
          // Prefer the instance name (user-facing), but fall back to the component name.
          addButtonName(names, instance.name);
          addButtonName(names, main.name);
        }
      } catch {
        // Ignore instances that can't resolve their main component.
      }
    }
  }

  return [...names];
}

figma.ui.onmessage = async (msg) => {
  if (msg.type === 'count-buttons') {
    const names = await getButtonNamesInDocument();
    figma.ui.postMessage({ type: 'buttons-count', count: names.length, names });
  }
};

