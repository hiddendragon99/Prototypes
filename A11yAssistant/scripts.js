// Make fields draggable
document.querySelectorAll('.field-item.draggable').forEach(item => {
    item.addEventListener('dragstart', function(e) {
        e.dataTransfer.effectAllowed = 'copy';
        e.dataTransfer.setData('text/plain', this.querySelector('.field-label').textContent);
    });

    item.addEventListener('click', function() {
        alert('Field: ' + this.querySelector('.field-label').textContent);
    });
});

// Make document preview droppable
const previewArea = document.querySelector('.preview-area');
previewArea.addEventListener('dragover', function(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'copy';
});

previewArea.addEventListener('drop', function(e) {
    e.preventDefault();
    const fieldName = e.dataTransfer.getData('text/plain');
    alert('Dropped field: ' + fieldName + ' at position');
});

// Header button interactions
document.querySelector('.send-btn').addEventListener('click', function() {
    alert('Send document functionality');
});

// Toggle field section
document.querySelector('.field-header').addEventListener('click', function() {
    alert('User profile menu');
});

// Sort functionality
document.querySelectorAll('.field-item').forEach(item => {
    item.addEventListener('mouseenter', function() {
        this.style.backgroundColor = '#e8f4f8';
    });
    
    item.addEventListener('mouseleave', function() {
        this.style.backgroundColor = 'transparent';
    });
});

// A11y Assistant Modal functionality
const a11yBtn = document.querySelector('.a11y-btn');
const a11yModal = document.getElementById('a11yModal');
const beginBtn = document.getElementById('beginBtn');
const cancelBtn = document.getElementById('cancelBtn');

// Open modal when A11y Assistant button is clicked
a11yBtn.addEventListener('click', function() {
    a11yModal.classList.add('active');
    a11yModal.setAttribute('aria-hidden', 'false');
    // Focus the first button in the modal
    beginBtn.focus();
});

// Close modal when Cancel button is clicked
cancelBtn.addEventListener('click', function() {
    a11yModal.classList.remove('active');
    a11yModal.setAttribute('aria-hidden', 'true');
    // Return focus to A11y Assistant button
    a11yBtn.focus();
});

// Move to Step 1 when Let's Begin is clicked
beginBtn.addEventListener('click', function() {
    const modalHeader = a11yModal.querySelector('.modal-header');
    const modalBody = a11yModal.querySelector('.modal-body');
    const modalFooter = a11yModal.querySelector('.modal-footer');

    modalHeader.innerHTML = '<h2 id="modalTitle">Step 1: Pre-work</h2>';

    modalBody.innerHTML = `
        <section>
            <h3>PDF source file</h3>
            <p>Uploaded files should pass the Accessibility Checker in <a href="https://helpx.adobe.com/acrobat/using/create-verified-pdf-accessibility.html" target="_blank" rel="noopener noreferrer">Adobe Acrobat</a> before uploading.</p>
        </section>
        <section style="margin-top: 16px;">
            <h3>Word source file</h3>
            <p>The Word file should be reviewed with the <a href="https://support.microsoft.com/en-us/office/check-accessibility-in-word-8b695d51-9d35-4d10-9366-5d93f5f12b1f" target="_blank" rel="noopener noreferrer">Check Accessibility</a> feature in Microsoft Word.</p>
        </section>
    `;

    modalFooter.innerHTML = `
        <button id="reuploadBtn" class="modal-btn-secondary">Reupload document</button>
        <button id="cancelBtn" class="modal-btn-secondary">Cancel</button>
        <button id="didThatBtn" class="modal-btn-primary">I did that</button>

    `;

    // Hook new buttons for Step 1
    document.getElementById('didThatBtn').addEventListener('click', function() {
        const modalHeader = a11yModal.querySelector('.modal-header');
        const modalBody = a11yModal.querySelector('.modal-body');
        const modalFooter = a11yModal.querySelector('.modal-footer');

        modalHeader.innerHTML = '<h2 id="modalTitle">Step 2: Tables</h2>';

        modalBody.innerHTML = `

            <p>Tables within tables are completely inaccessible to most users.</p>
            <p>Does your document contain tables within tables?</p>
            <div style="margin-top: 16px;">
                <img src="tablesWithinTable.png" alt="Example of a table within a table" style="max-width:100%;height:auto;border:1px solid #ddd;border-radius:4px;" />
            </div>
            
        `;

        modalFooter.innerHTML = `
            <button id="fixReuploadBtn" class="modal-btn-secondary">Fix and Reupload</button>
            <button id="cancelBtn" class="modal-btn-secondary">Cancel</button>
            <button id="nextBtn" class="modal-btn-primary">Next</button>
        `;

        document.getElementById('fixReuploadBtn').addEventListener('click', function() {
            alert('Please fix table structure and reupload your document.');
        });

        document.getElementById('cancelBtn').addEventListener('click', function() {
            a11yModal.classList.remove('active');
            a11yModal.setAttribute('aria-hidden', 'true');
            a11yBtn.focus();
        });

        document.getElementById('nextBtn').addEventListener('click', function() {
            const modalHeader = a11yModal.querySelector('.modal-header');
            const modalBody = a11yModal.querySelector('.modal-body');
            const modalFooter = a11yModal.querySelector('.modal-footer');

            modalHeader.innerHTML = '<h2 id="modalTitle">Step 3: Are all fields labelled?</h2>';

            modalBody.innerHTML = `
                <p>Paste your HTML code below so the assistant can count form controls and labels.</p>
                <textarea id="htmlInput" style="width:100%;height:220px;resize:vertical;"></textarea>
                <div style="margin-top:12px;"><button id="uploadHtmlBtn" class="modal-btn-primary">Upload HTML</button></div>
                <div id="analysisOutput" style="margin-top:16px;"></div>
            `;

            modalFooter.innerHTML = `
                <button id="cancelBtn" class="modal-btn-secondary">Cancel</button>
                <button id="step3NextBtn" class="modal-btn-primary" disabled>Next</button>
            `;

            const analysisOutput = document.getElementById('analysisOutput');
            const step3NextBtn = document.getElementById('step3NextBtn');
            const htmlInput = document.getElementById('htmlInput');
            let uploadedHtmlState = null;
            let activeDetailsView = null;
            let currentAnalysisResults = null;

            function createUploadedHtmlState(html) {
                const parser = new DOMParser();
                const doc = parser.parseFromString(html, 'text/html');

                return {
                    originalHtml: html,
                    hasHtmlTag: /<html[\s>]/i.test(html),
                    hasDoctype: /<!doctype/i.test(html),
                    doc,
                };
            }

            function serializeUploadedHtml() {
                if (!uploadedHtmlState) return '';

                if (uploadedHtmlState.hasHtmlTag) {
                    const doctype = uploadedHtmlState.hasDoctype ? '<!DOCTYPE html>\n' : '';
                    return `${doctype}${uploadedHtmlState.doc.documentElement.outerHTML}`;
                }

                return uploadedHtmlState.doc.body.innerHTML;
            }

            function inspectHtml(doc) {
                const controls = {
                    text: [...doc.querySelectorAll('input[type="text"], input:not([type])')],
                    checkbox: [...doc.querySelectorAll('input[type="checkbox"]')],
                    radio: [...doc.querySelectorAll('input[type="radio"]')],
                    dropdown: [...doc.querySelectorAll('select')],
                };

                const isValidText = text => text && text.trim();

                function normalizeAccessibleName(text) {
                    if (!text) return '';

                    return text.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
                }

                function getNodeText(node) {
                    if (!node) return '';

                    const clone = node.cloneNode(true);
                    clone.querySelectorAll('script, style, .tab-error-message, [aria-hidden="true"]').forEach(el => el.remove());

                    return normalizeAccessibleName(clone.textContent || '');
                }

                function getRawNodeText(node) {
                    if (!node) return '';

                    const clone = node.cloneNode(true);
                    clone.querySelectorAll('script, style, .tab-error-message, [aria-hidden="true"]').forEach(el => el.remove());

                    return (clone.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
                }

                function getAssociatedLabels(node) {
                    const labels = node.labels ? Array.from(node.labels) : [];

                    let parent = node.parentElement;
                    while (parent) {
                        if (parent.tagName.toLowerCase() === 'label' && !labels.includes(parent)) {
                            labels.push(parent);
                        }
                        parent = parent.parentElement;
                    }

                    return labels;
                }

                function hasStatusOnlyLabel(node, statusWord) {
                    const escapedStatus = statusWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    const statusRegex = new RegExp(`^${escapedStatus}$`, 'i');

                    const ariaLabelledby = node.getAttribute('aria-labelledby');
                    if (ariaLabelledby && ariaLabelledby.trim()) {
                        const labelledbyText = ariaLabelledby
                            .split(/\s+/)
                            .map(id => getRawNodeText(doc.getElementById(id)))
                            .filter(Boolean)
                            .join(' ')
                            .trim();

                        if (statusRegex.test(labelledbyText)) return true;
                    }

                    const ariaLabel = (node.getAttribute('aria-label') || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
                    if (statusRegex.test(ariaLabel)) return true;

                    const labelText = getAssociatedLabels(node)
                        .map(label => getRawNodeText(label))
                        .filter(Boolean)
                        .join(' ')
                        .trim();

                    return statusRegex.test(labelText);
                }

                function computeAccessibleName(node) {
                    if (!node) return '';

                    const ariaLabelledby = node.getAttribute('aria-labelledby');
                    if (ariaLabelledby && ariaLabelledby.trim()) {
                        const labelledbyText = ariaLabelledby
                            .split(/\s+/)
                            .map(id => getNodeText(doc.getElementById(id)))
                            .filter(Boolean)
                            .join(' ')
                            .trim();

                        if (labelledbyText) return labelledbyText;
                    }

                    const ariaLabel = normalizeAccessibleName(node.getAttribute('aria-label'));
                    if (ariaLabel) return ariaLabel;

                    const labelText = getAssociatedLabels(node)
                        .map(label => getNodeText(label))
                        .filter(Boolean)
                        .join(' ')
                        .trim();
                    if (labelText) return labelText;

                    const titleText = normalizeAccessibleName(node.getAttribute('title'));
                    if (titleText) return titleText;

                    return '';
                }

                function getControlName(node, index) {
                    const attributeCandidates = [
                        node.getAttribute('name'),
                        node.getAttribute('id'),
                        node.getAttribute('placeholder')
                    ];
                    const firstValid = attributeCandidates
                        .map(value => normalizeAccessibleName(value))
                        .find(Boolean);
                    if (firstValid) return firstValid.trim();

                    return `${node.tagName.toLowerCase()}-${index + 1}`;
                }

                function getFieldContent(node) {
                    if (!node) return '';

                    if (node.tagName.toLowerCase() === 'select') {
                        const optionText = [...node.querySelectorAll('option')]
                            .map(option => option.textContent.trim())
                            .filter(Boolean)
                            .join(', ');
                        return optionText || 'No option text';
                    }

                    const value = normalizeAccessibleName(node.value || '');
                    if (value) return value;

                    const placeholder = normalizeAccessibleName(node.getAttribute('placeholder'));
                    if (placeholder) return placeholder;

                    const text = normalizeAccessibleName(node.textContent || '');
                    if (text) return text;

                    return 'No field content';
                }

                function getEditableLabelTarget(node) {
                    const ariaLabelledby = node.getAttribute('aria-labelledby');
                    if (ariaLabelledby && ariaLabelledby.trim()) {
                        const firstTarget = ariaLabelledby
                            .split(/\s+/)
                            .map(id => doc.getElementById(id))
                            .find(Boolean);

                        if (firstTarget) {
                            return { kind: 'textContent', element: firstTarget };
                        }
                    }

                    if (node.hasAttribute('aria-label')) {
                        return { kind: 'attribute', element: node, attribute: 'aria-label' };
                    }

                    const associatedLabels = getAssociatedLabels(node);
                    if (associatedLabels.length > 0) {
                        return { kind: 'textContent', element: associatedLabels[0] };
                    }

                    if (node.hasAttribute('title')) {
                        return { kind: 'attribute', element: node, attribute: 'title' };
                    }

                    return { kind: 'attribute', element: node, attribute: 'aria-label' };
                }

                function getVisibleTextContext(node) {
                    const elements = [...doc.querySelectorAll('*')];
                    const index = elements.indexOf(node);
                    const lines = [];

                    for (let currentIndex = index - 1; currentIndex >= 0 && lines.length < 3; currentIndex -= 1) {
                        const currentElement = elements[currentIndex];
                        if (!currentElement) continue;

                        const tagName = currentElement.tagName.toLowerCase();
                        if (['script', 'style', 'label', 'input', 'select', 'option', 'button', 'textarea'].includes(tagName)) {
                            continue;
                        }

                        const text = getRawNodeText(currentElement);
                        if (!text) continue;

                        lines.push(text);
                    }

                    return lines.reverse();
                }

                function hasRadioGroupLabel(node) {
                    const accessibleName = computeAccessibleName(node);
                    return /^(required|optional)\s*[-:–—]\s*radio group\b.*\bradio\s*\d+\s*$/i.test(accessibleName);
                }

                function hasDropdownLabel(node) {
                    const accessibleName = computeAccessibleName(node);
                    return /^((required|optional)\s*[-:–—]\s*)?dropdown\b/i.test(accessibleName);
                }

                function createFieldItem(node, index, type, column) {
                    const currentLabel = column === 'labeled'
                        ? getLabelName(node, index)
                        : getMissingName(node, index, type);

                    return {
                        type,
                        column,
                        index,
                        label: currentLabel,
                        content: getFieldContent(node),
                        visibleTextContext: getVisibleTextContext(node),
                        target: getEditableLabelTarget(node),
                    };
                }

                function getMissingName(node, index, type) {
                    if (type === 'text' && hasStatusOnlyLabel(node, 'Required')) {
                        return 'Required - Unlabeled';
                    }

                    if (type === 'checkbox' && hasStatusOnlyLabel(node, 'Optional')) {
                        return 'Optional - Unlabeled';
                    }

                    if (type === 'radio' && hasRadioGroupLabel(node)) {
                        return `Unlabeled ${computeAccessibleName(node) || getControlName(node, index)}`;
                    }

                    if (type === 'dropdown' && hasDropdownLabel(node)) {
                        return `Unlabeled ${computeAccessibleName(node) || getControlName(node, index)}`;
                    }

                    return getControlName(node, index);
                }

                function getLabelName(node, index) {
                    return computeAccessibleName(node) || getControlName(node, index);
                }

                const labelCheck = (node, type) => {
                    if (hasStatusOnlyLabel(node, 'Required') || hasStatusOnlyLabel(node, 'Optional')) {
                        return false;
                    }

                    if (type === 'radio' && hasRadioGroupLabel(node)) {
                        return false;
                    }

                    if (type === 'dropdown' && hasDropdownLabel(node)) {
                        return false;
                    }

                    return Boolean(computeAccessibleName(node));
                };

                const summary = {};
                let totalMissing = 0;

                for (const type of ['text','checkbox','radio','dropdown']) {
                    const allControls = controls[type];
                    const labeled = allControls.filter(control => labelCheck(control, type));
                    const missingElements = allControls.filter(control => !labelCheck(control, type));

                    summary[type] = {
                        total: allControls.length,
                        labeled: labeled.length,
                        missing: missingElements.length,
                        elements: allControls,
                        missingElements,
                        labeledItems: labeled.map((el, idx) => createFieldItem(el, idx, type, 'labeled')),
                        missingItems: missingElements.map((el, idx) => createFieldItem(el, idx, type, 'missing')),
                    };
                    totalMissing += summary[type].missing;
                }

                return { summary, totalMissing };
            }

            function renderAnalysis(results, options = {}) {
                const { summary, totalMissing } = results;
                const { showUnlabeledError = false } = options;

                currentAnalysisResults = results;

                function escapeHtml(value) {
                    return String(value)
                        .replace(/&/g, '&amp;')
                        .replace(/</g, '&lt;')
                        .replace(/>/g, '&gt;')
                        .replace(/"/g, '&quot;')
                        .replace(/'/g, '&#39;');
                }

                function renderCountLink(type, column, count) {
                    if (count > 0 && (column === 'labeled' || column === 'missing')) {
                        const emphasisStyle = showUnlabeledError && column === 'missing'
                            ? 'font-weight:700;'
                            : '';
                        return `<button type="button" class="analysis-count-link" data-type="${type}" data-column="${column}" aria-label="Show ${column} names for ${type}" style="${emphasisStyle}">${count}</button>`;
                    }

                    if (showUnlabeledError && column === 'missing' && count > 0) {
                        return `<span style="font-weight:700;">${count}</span>`;
                    }

                    return String(count);
                }

                function renderDetailsList(type, column) {
                    const fieldSummary = summary[type];
                    const items = column === 'labeled' ? fieldSummary.labeledItems : fieldSummary.missingItems;
                    const title = column === 'labeled' ? 'Labeled names' : 'Unlabeled field names';

                    return `
                        <h4 style="margin:0 0 6px 0;">${type} - ${title}</h4>
                        <ul style="margin:0;padding-left:18px;">
                            ${items.map((item, index) => `
                                <li data-item-index="${index}" style="margin-bottom:6px;">
                                    <span class="field-label-text">${escapeHtml(item.label)}</span>
                                    <button type="button" class="field-action-link" data-action="edit" data-type="${type}" data-column="${column}" data-index="${index}" style="margin-left:8px;background:none;border:none;padding:0;text-decoration:underline;cursor:pointer;color:#0066cc;">edit</button>
                                    <button type="button" class="field-action-link" data-action="context" data-type="${type}" data-column="${column}" data-index="${index}" aria-label="Show visible context" style="margin-left:8px;background:none;border:none;padding:0;text-decoration:underline;cursor:pointer;color:#0066cc;">context ▼</button>
                                    <div class="field-html-context-panel" style="display:none;margin-top:8px;padding:8px;border:1px solid #ddd;border-radius:4px;background:#fff;">
                                        <div style="margin-bottom:8px;"><strong>${escapeHtml(item.label)}</strong></div>
                                        <div style="font-size:12px;color:#555;margin-bottom:4px;">Visible text above this form field:</div>
                                        <div style="background:#f7f7f7;padding:6px;border-radius:4px;">
                                            ${item.visibleTextContext.length > 0
                                                ? item.visibleTextContext.map(line => `<div style="font-size:12px;line-height:1.5;margin-bottom:4px;">${escapeHtml(line)}</div>`).join('')
                                                : '<div style="font-size:12px;line-height:1.5;">No nearby visible text found.</div>'}
                                        </div>
                                    </div>
                                </li>
                            `).join('') || '<li>None</li>'}
                        </ul>
                    `;
                }

                function rerenderDetailsPanel() {
                    if (!activeDetailsView) return;

                    const detailsPanel = document.getElementById('analysisDetails');
                    if (!detailsPanel) return;

                    detailsPanel.style.display = 'block';
                    detailsPanel.innerHTML = renderDetailsList(activeDetailsView.type, activeDetailsView.column);
                    bindDetailsPanelEvents(detailsPanel);
                }

                function updateFieldLabel(item, newLabel) {
                    const trimmedLabel = newLabel.trim();
                    if (!trimmedLabel || !item || !item.target || !item.target.element) return;

                    if (item.target.kind === 'textContent') {
                        item.target.element.textContent = trimmedLabel;
                    } else if (item.target.kind === 'attribute') {
                        item.target.element.setAttribute(item.target.attribute, trimmedLabel);
                    }

                    if (uploadedHtmlState) {
                        uploadedHtmlState.serializedHtml = serializeUploadedHtml();
                    }

                    const nextResults = inspectHtml(uploadedHtmlState.doc);
                    renderAnalysis(nextResults);
                }

                function bindDetailsPanelEvents(detailsPanel) {
                    detailsPanel.querySelectorAll('.field-action-link').forEach(button => {
                        button.addEventListener('click', function() {
                            const type = this.getAttribute('data-type');
                            const column = this.getAttribute('data-column');
                            const index = Number(this.getAttribute('data-index'));
                            const action = this.getAttribute('data-action');
                            const fieldSummary = summary[type];
                            const items = column === 'labeled' ? fieldSummary.labeledItems : fieldSummary.missingItems;
                            const item = items[index];
                            const listItem = this.closest('li');

                            if (!item || !listItem) return;

                            if (action === 'context') {
                                const panel = listItem.querySelector('.field-html-context-panel');
                                if (panel) {
                                    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
                                }
                                return;
                            }

                            if (action === 'edit') {
                                listItem.innerHTML = `
                                    <input type="text" class="field-label-input" value="${escapeHtml(item.label)}" style="width:70%;padding:4px 6px;" />
                                    <button type="button" class="field-update-link" style="margin-left:8px;background:none;border:none;padding:0;text-decoration:underline;cursor:pointer;color:#0066cc;">update</button>
                                `;

                                const input = listItem.querySelector('.field-label-input');
                                const updateButton = listItem.querySelector('.field-update-link');

                                if (input) {
                                    input.focus();
                                    input.select();
                                }

                                updateButton?.addEventListener('click', function() {
                                    const nextLabel = input ? input.value : '';
                                    updateFieldLabel(item, nextLabel);
                                });
                            }
                        });
                    });
                }

                const tableRows = Object.entries(summary).map(([key, vals]) => {
                    return `<tr><td>${key}</td><td>${vals.total}</td><td>${renderCountLink(key, 'labeled', vals.labeled)}</td><td>${renderCountLink(key, 'missing', vals.missing)}</td></tr>`;
                }).join('');

                let html = '';

                if (showUnlabeledError && totalMissing > 0) {
                    html += '<p id="step4ValidationError" tabindex="-1" style="margin:0 0 12px 0;color:#a00;font-weight:700;">There are still unlabeled form fields in this envelope. Assistive technology users will have difficulty completing this form</p>';
                }

                html += `<div><table style="width:100%;border-collapse:collapse;"><thead><tr><th style="text-align:left;border-bottom:1px solid #ddd;padding:6px;">Field type</th><th style="text-align:left;border-bottom:1px solid #ddd;padding:6px;">Total</th><th style="text-align:left;border-bottom:1px solid #ddd;padding:6px;">Labeled</th><th style="text-align:left;border-bottom:1px solid #ddd;padding:6px;">Unlabeled</th></tr></thead><tbody>${tableRows}</tbody></table></div>`;
                html += '<div id="analysisDetails" style="display:none;margin-top:12px;padding:10px;border:1px solid #ddd;border-radius:6px;background:#fafafa;"></div>';

                if (totalMissing === 0) {
                    html += '<p style="margin-top:12px;color:#2d7a2d;font-weight:600;">All fields have labels.</p>';
                } else {
                    html += '<p style="margin-top:12px;color:#a00;font-weight:600;">Some fields are missing proper labels.</p>';
                }

                const outputEl = document.getElementById('analysisOutput');
                outputEl.innerHTML = html;

                const detailsPanel = document.getElementById('analysisDetails');
                outputEl.querySelectorAll('.analysis-count-link').forEach(link => {
                    link.addEventListener('click', function() {
                        const type = this.getAttribute('data-type');
                        const column = this.getAttribute('data-column');
                        activeDetailsView = { type, column };
                        detailsPanel.style.display = 'block';
                        detailsPanel.innerHTML = renderDetailsList(type, column);
                        bindDetailsPanelEvents(detailsPanel);
                    });
                });

                if (activeDetailsView) {
                    rerenderDetailsPanel();
                }

                if (showUnlabeledError && totalMissing > 0) {
                    const firstMissingLink = outputEl.querySelector('.analysis-count-link[data-column="missing"]');
                    if (firstMissingLink) {
                        firstMissingLink.focus();
                    }
                }
            }

            function getDuplicateLabelGroups(results) {
                const labelMap = new Map();

                Object.entries(results.summary).forEach(([type, fieldSummary]) => {
                    fieldSummary.labeledItems.forEach(item => {
                        const label = (item.label || '').trim();
                        if (!label) return;

                        const key = label.toLowerCase();
                        if (!labelMap.has(key)) {
                            labelMap.set(key, { label, items: [] });
                        }

                        labelMap.get(key).items.push({ ...item, fieldType: type });
                    });
                });

                return [...labelMap.values()].filter(group => group.items.length > 1);
            }

            function renderStep4Point1(results) {
                const modalHeader = a11yModal.querySelector('.modal-header');
                const modalBody = a11yModal.querySelector('.modal-body');
                const modalFooter = a11yModal.querySelector('.modal-footer');

                const escapeHtml = value =>
                    String(value)
                        .replace(/&/g, '&amp;')
                        .replace(/</g, '&lt;')
                        .replace(/>/g, '&gt;')
                        .replace(/"/g, '&quot;')
                        .replace(/'/g, '&#39;');

                const uploadedDoc = uploadedHtmlState && uploadedHtmlState.doc;

                function getButtonAccessibleName(node) {
                    const ariaLabelledby = node.getAttribute('aria-labelledby');
                    if (ariaLabelledby && ariaLabelledby.trim()) {
                        const text = ariaLabelledby.split(/\s+/)
                            .map(id => {
                                const el = uploadedDoc.getElementById(id);
                                return el ? (el.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim() : '';
                            })
                            .filter(Boolean)
                            .join(' ');
                        if (text) return text;
                    }
                    const ariaLabel = (node.getAttribute('aria-label') || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
                    if (ariaLabel) return ariaLabel;
                    const textContent = (node.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
                    if (textContent) return textContent;
                    return (node.getAttribute('title') || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
                }

                function getButtonVisibleTextContext(node) {
                    const elements = [...uploadedDoc.querySelectorAll('*')];
                    const index = elements.indexOf(node);
                    const lines = [];
                    for (let i = index - 1; i >= 0 && lines.length < 3; i--) {
                        const el = elements[i];
                        if (!el) continue;
                        const tagName = el.tagName.toLowerCase();
                        if (['script', 'style', 'label', 'input', 'select', 'option', 'button', 'textarea'].includes(tagName)) continue;
                        const text = (el.textContent || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
                        if (!text) continue;
                        lines.push(text);
                    }
                    return lines.reverse();
                }

                function getButtonEditTarget(node) {
                    const ariaLabelledby = node.getAttribute('aria-labelledby');
                    if (ariaLabelledby && ariaLabelledby.trim()) {
                        const firstTarget = ariaLabelledby.split(/\s+/).map(id => uploadedDoc.getElementById(id)).find(Boolean);
                        if (firstTarget) return { kind: 'textContent', element: firstTarget };
                    }
                    if (node.hasAttribute('aria-label')) {
                        return { kind: 'attribute', element: node, attribute: 'aria-label' };
                    }
                    return { kind: 'textContent', element: node };
                }

                const allButtons = uploadedDoc ? [...uploadedDoc.querySelectorAll('button')] : [];
                const signatureItems = allButtons
                    .map(btn => ({ node: btn, label: getButtonAccessibleName(btn) }))
                    .filter(({ label }) => !/^(change|clear)$/i.test(label.trim()))
                    .map(({ node, label }) => ({
                        label: label || '(no accessible name)',
                        visibleTextContext: getButtonVisibleTextContext(node),
                        target: getButtonEditTarget(node),
                    }));

                function renderSignatureList(items) {
                    if (items.length === 0) {
                        return '<p style="margin:0;color:#555;">No signature or initial fields were found.</p>';
                    }
                    return `
                        <ul style="margin:0;padding-left:18px;">
                            ${items.map((item, index) => `
                                <li data-item-index="${index}" style="margin-bottom:6px;">
                                    <span class="sig-label-text">${escapeHtml(item.label)}</span>
                                    <button type="button" class="sig-action-link" data-action="edit" data-index="${index}" style="margin-left:8px;background:none;border:none;padding:0;text-decoration:underline;cursor:pointer;color:#0066cc;">edit</button>
                                    <button type="button" class="sig-action-link" data-action="context" data-index="${index}" aria-label="Show visible context for ${escapeHtml(item.label)}" style="margin-left:8px;background:none;border:none;padding:0;text-decoration:underline;cursor:pointer;color:#0066cc;">context &#9660;</button>
                                    <div class="sig-context-panel" style="display:none;margin-top:8px;padding:8px;border:1px solid #ddd;border-radius:4px;background:#fff;">
                                        <div style="margin-bottom:8px;"><strong>${escapeHtml(item.label)}</strong></div>
                                        <div style="font-size:12px;color:#555;margin-bottom:4px;">Visible text above this form field:</div>
                                        <div style="background:#f7f7f7;padding:6px;border-radius:4px;">
                                            ${item.visibleTextContext.length > 0
                                                ? item.visibleTextContext.map(line => `<div style="font-size:12px;line-height:1.5;margin-bottom:4px;">${escapeHtml(line)}</div>`).join('')
                                                : '<div style="font-size:12px;line-height:1.5;">No nearby visible text found.</div>'}
                                        </div>
                                    </div>
                                </li>
                            `).join('')}
                        </ul>
                    `;
                }

                modalHeader.innerHTML = '<h2 id="modalTitle">Step 4.1: (Optional) Add more detail to Signatures</h2>';
                modalBody.innerHTML = `
                    <p>Signature and Initial tabs are by default shown as "Required - Sign here" and "Required - Initial here." You may optionally add more detail in their label to differentiate between them, for example "Required - Parent's or Guardian's Signature" or "Required - Spouse Signature". If you'd like to add more detail, you can do so here.</p>
                    <div id="signatureFieldList" style="margin-top:16px;">${renderSignatureList(signatureItems)}</div>
                `;
                modalFooter.innerHTML = `
                    <button id="cancelBtn" class="modal-btn-secondary">Cancel</button>
                    <button id="step4Point1NextBtn" class="modal-btn-primary">Next</button>
                `;

                document.getElementById('cancelBtn').addEventListener('click', function() {
                    a11yModal.classList.remove('active');
                    a11yModal.setAttribute('aria-hidden', 'true');
                    a11yBtn.focus();
                });

                document.getElementById('step4Point1NextBtn').addEventListener('click', function() {
                    const latestResults = inspectHtml(uploadedHtmlState.doc);
                    renderStep5DuplicateLabels(latestResults);
                });

                function bindSignatureListEvents() {
                    const signatureFieldList = document.getElementById('signatureFieldList');
                    if (!signatureFieldList) return;

                    signatureFieldList.querySelectorAll('.sig-action-link').forEach(button => {
                        button.addEventListener('click', function() {
                            const index = Number(this.getAttribute('data-index'));
                            const action = this.getAttribute('data-action');
                            const item = signatureItems[index];
                            const listItem = this.closest('li');

                            if (!item || !listItem) return;

                            if (action === 'context') {
                                const panel = listItem.querySelector('.sig-context-panel');
                                if (panel) {
                                    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
                                }
                                return;
                            }

                            if (action === 'edit') {
                                listItem.innerHTML = `
                                    <input type="text" class="sig-label-input" value="${escapeHtml(item.label)}" style="width:70%;padding:4px 6px;" />
                                    <button type="button" class="sig-update-link" style="margin-left:8px;background:none;border:none;padding:0;text-decoration:underline;cursor:pointer;color:#0066cc;">update</button>
                                `;

                                const input = listItem.querySelector('.sig-label-input');
                                const updateButton = listItem.querySelector('.sig-update-link');

                                if (input) {
                                    input.focus();
                                    input.select();
                                }

                                updateButton?.addEventListener('click', function() {
                                    const nextLabel = input ? input.value.trim() : '';
                                    if (!nextLabel || !item.target || !item.target.element) return;

                                    if (item.target.kind === 'textContent') {
                                        item.target.element.textContent = nextLabel;
                                    } else if (item.target.kind === 'attribute') {
                                        item.target.element.setAttribute(item.target.attribute, nextLabel);
                                    }

                                    if (uploadedHtmlState) {
                                        uploadedHtmlState.serializedHtml = serializeUploadedHtml();
                                    }

                                    item.label = nextLabel;

                                    const listEl = document.getElementById('signatureFieldList');
                                    if (listEl) {
                                        listEl.innerHTML = renderSignatureList(signatureItems);
                                        bindSignatureListEvents();
                                    }
                                });
                            }
                        });
                    });
                }

                bindSignatureListEvents();
            }

            function renderStep5DuplicateLabels(results) {
                const modalHeader = a11yModal.querySelector('.modal-header');
                const modalBody = a11yModal.querySelector('.modal-body');
                const modalFooter = a11yModal.querySelector('.modal-footer');

                const escapeHtml = value =>
                    String(value)
                        .replace(/&/g, '&amp;')
                        .replace(/</g, '&lt;')
                        .replace(/>/g, '&gt;')
                        .replace(/"/g, '&quot;')
                        .replace(/'/g, '&#39;');

                const duplicateGroups = getDuplicateLabelGroups(results);

                modalHeader.innerHTML = '<h2 id="modalTitle">Step 5: Remove Duplicate Field Labels</h2>';
                modalBody.innerHTML = `
                    <p style="margin:0 0 12px 0;">Duplicate field names can be confusing to users who use assistive technology. Unless the field name requires the exact same field information (such as a Today's Date text field or a Signature field that appears on every page) then each field name should be unique. Adding a number to the end of the field name (such as 'Address 2') or descriptor (such as 'Parent's Address'), for example, can make them unique.</p>
                    <div id="duplicateOutput"></div>
                `;
                modalFooter.innerHTML = `
                    <button id="cancelBtn" class="modal-btn-secondary">Cancel</button>
                    <button id="step5NextBtn" class="modal-btn-primary">Next</button>
                `;

                document.getElementById('cancelBtn').addEventListener('click', function() {
                    a11yModal.classList.remove('active');
                    a11yModal.setAttribute('aria-hidden', 'true');
                    a11yBtn.focus();
                });

                document.getElementById('step5NextBtn').addEventListener('click', function() {
                    alert('Proceeding to the next step...');
                });

                const outputEl = document.getElementById('duplicateOutput');

                function bindDuplicateEvents() {
                    outputEl.querySelectorAll('.duplicate-action-link').forEach(button => {
                        button.addEventListener('click', function() {
                            const groupIndex = Number(this.getAttribute('data-group-index'));
                            const itemIndex = Number(this.getAttribute('data-item-index'));
                            const action = this.getAttribute('data-action');
                            const group = duplicateGroups[groupIndex];
                            const item = group && group.items ? group.items[itemIndex] : null;
                            const listItem = this.closest('li');

                            if (!item || !listItem) return;

                            if (action === 'context') {
                                const panel = listItem.querySelector('.duplicate-context-panel');
                                if (panel) {
                                    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
                                }
                                return;
                            }

                            if (action === 'edit') {
                                listItem.innerHTML = `
                                    <input type="text" class="duplicate-label-input" value="${escapeHtml(item.label)}" style="width:70%;padding:4px 6px;" />
                                    <button type="button" class="duplicate-update-link" style="margin-left:8px;background:none;border:none;padding:0;text-decoration:underline;cursor:pointer;color:#0066cc;">update</button>
                                `;

                                const input = listItem.querySelector('.duplicate-label-input');
                                const updateButton = listItem.querySelector('.duplicate-update-link');

                                if (input) {
                                    input.focus();
                                    input.select();
                                }

                                updateButton?.addEventListener('click', function() {
                                    const nextLabel = input ? input.value.trim() : '';
                                    if (!nextLabel || !item.target || !item.target.element) return;

                                    if (item.target.kind === 'textContent') {
                                        item.target.element.textContent = nextLabel;
                                    } else if (item.target.kind === 'attribute') {
                                        item.target.element.setAttribute(item.target.attribute, nextLabel);
                                    }

                                    if (uploadedHtmlState) {
                                        uploadedHtmlState.serializedHtml = serializeUploadedHtml();
                                    }

                                    const refreshedResults = inspectHtml(uploadedHtmlState.doc);
                                    renderStep5DuplicateLabels(refreshedResults);
                                });
                            }
                        });
                    });
                }

                if (duplicateGroups.length === 0) {
                    outputEl.innerHTML = '<p style="margin:0;color:#2d7a2d;font-weight:600;">No duplicate field labels were found. Continue to the next step.</p>';
                    return;
                }

                const groupsHtml = duplicateGroups.map((group, groupIndex) => `
                    <div style="margin-bottom:14px;">
                        <h4 style="margin:0 0 6px 0;">Duplicate label: ${escapeHtml(group.label)}</h4>
                        <ul style="margin:0;padding-left:18px;">
                            ${group.items.map((item, itemIndex) => `
                                <li style="margin-bottom:6px;">
                                    <span><strong>${escapeHtml(item.label)}</strong> (${escapeHtml(item.fieldType)})</span>
                                    <button type="button" class="duplicate-action-link" data-action="edit" data-group-index="${groupIndex}" data-item-index="${itemIndex}" style="margin-left:8px;background:none;border:none;padding:0;text-decoration:underline;cursor:pointer;color:#0066cc;">edit</button>
                                    <button type="button" class="duplicate-action-link" data-action="context" data-group-index="${groupIndex}" data-item-index="${itemIndex}" style="margin-left:8px;background:none;border:none;padding:0;text-decoration:underline;cursor:pointer;color:#0066cc;">context ▼</button>
                                    <div class="duplicate-context-panel" style="display:none;margin-top:8px;padding:8px;border:1px solid #ddd;border-radius:4px;background:#fff;">
                                        <div style="margin-bottom:8px;"><strong>${escapeHtml(item.label)}</strong></div>
                                        <div style="font-size:12px;color:#555;margin-bottom:4px;">Visible text above this form field</div>
                                        <div style="background:#f7f7f7;padding:6px;border-radius:4px;">
                                            ${item.visibleTextContext.length > 0
                                                ? item.visibleTextContext.map(line => `<div style="font-size:12px;line-height:1.5;margin-bottom:4px;">${escapeHtml(line)}</div>`).join('')
                                                : '<div style="font-size:12px;line-height:1.5;">No nearby visible text found.</div>'}
                                        </div>
                                    </div>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                `).join('');

                outputEl.innerHTML = groupsHtml;
                bindDuplicateEvents();
            }

            document.getElementById('uploadHtmlBtn').addEventListener('click', function() {
                const html = htmlInput.value;
                if (!html.trim()) {
                    document.getElementById('analysisOutput').innerHTML = '<p style="color:#a00;">Please paste HTML code to analyze.</p>';
                    return;
                }
                uploadedHtmlState = createUploadedHtmlState(html);
                activeDetailsView = null;
                const results = inspectHtml(uploadedHtmlState.doc);

                const modalHeader = a11yModal.querySelector('.modal-header');
                const modalBody = a11yModal.querySelector('.modal-body');
                const modalFooter = a11yModal.querySelector('.modal-footer');

                modalHeader.innerHTML = '<h2 id="modalTitle">Step 4: Label fields</h2>';
                modalBody.innerHTML = '<div id="analysisOutput"></div>';
                modalFooter.innerHTML = `
                    <button id="cancelBtn" class="modal-btn-secondary">Cancel</button>
                    <button id="step4NextBtn" class="modal-btn-primary">Next</button>
                `;

                document.getElementById('cancelBtn').addEventListener('click', function() {
                    a11yModal.classList.remove('active');
                    a11yModal.setAttribute('aria-hidden', 'true');
                    a11yBtn.focus();
                });

                document.getElementById('step4NextBtn').addEventListener('click', function() {
                    const latestResults = inspectHtml(uploadedHtmlState.doc);

                    if (latestResults.totalMissing > 0) {
                        renderAnalysis(latestResults, { showUnlabeledError: true });
                        return;
                    }

                    renderStep4Point1(latestResults);
                });

                renderAnalysis(results);
            });

            document.getElementById('cancelBtn').addEventListener('click', function() {
                a11yModal.classList.remove('active');
                a11yModal.setAttribute('aria-hidden', 'true');
                a11yBtn.focus();
            });

            step3NextBtn.disabled = true;
            htmlInput.focus();
        });

        document.getElementById('fixReuploadBtn').focus();
    });
    document.getElementById('reuploadBtn').addEventListener('click', function() {
        alert('Please reupload your source document now.');
    });
    document.getElementById('cancelBtn').addEventListener('click', function() {
        a11yModal.classList.remove('active');
        a11yModal.setAttribute('aria-hidden', 'true');
        a11yBtn.focus();
    });

    document.getElementById('didThatBtn').focus();
});

// Close modal when clicking outside of it
a11yModal.addEventListener('click', function(e) {
    if (e.target === a11yModal) {
        a11yModal.classList.remove('active');
        a11yModal.setAttribute('aria-hidden', 'true');
        a11yBtn.focus();
    }
});

// Close modal with Escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape' && a11yModal.classList.contains('active')) {
        a11yModal.classList.remove('active');
        a11yModal.setAttribute('aria-hidden', 'true');
        a11yBtn.focus();
    }
});
