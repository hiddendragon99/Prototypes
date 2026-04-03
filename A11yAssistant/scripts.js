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
        <button id="didThatBtn" class="modal-btn-primary">I did that</button>
        <button id="reuploadBtn" class="modal-btn-secondary">Reupload document</button>
        <button id="cancelBtn" class="modal-btn-secondary">Cancel</button>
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
                <img src="../tablesWithinTable.png" alt="Example of a table within a table" style="max-width:100%;height:auto;border:1px solid #ddd;border-radius:4px;" />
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

            function inspectHtml(html) {
                const parser = new DOMParser();
                const doc = parser.parseFromString(html, 'text/html');
                const controls = {
                    text: [...doc.querySelectorAll('input[type="text"], input:not([type])')],
                    checkbox: [...doc.querySelectorAll('input[type="checkbox"]')],
                    radio: [...doc.querySelectorAll('input[type="radio"]')],
                    dropdown: [...doc.querySelectorAll('select')],
                };

                const labelCheck = node => {
                    if (!node) return false;
                    const id = node.id;
                    if (id && doc.querySelector(`label[for="${id}"]`)) return true;
                    let parent = node.parentElement;
                    while (parent) {
                        if (parent.tagName.toLowerCase() === 'label') return true;
                        parent = parent.parentElement;
                    }
                    const ariaLabel = node.getAttribute('aria-label');
                    const ariaLabelledby = node.getAttribute('aria-labelledby');
                    const isValidText = text => text && text.trim() && text.trim().toLowerCase() !== 'required';

                    if (ariaLabel && isValidText(ariaLabel)) return true;
                    if (ariaLabelledby && ariaLabelledby.trim()) {
                        const ids = ariaLabelledby.split(/\s+/);
                        if (ids.some(labelid => {
                            const el = doc.getElementById(labelid);
                            return el && isValidText(el.textContent);
                        })) return true;
                    }

                    if (id && doc.querySelector(`label[for="${id}"]`)) {
                        const labelText = doc.querySelector(`label[for="${id}"]`).textContent;
                        if (isValidText(labelText)) return true;
                    }

                    parent = node.parentElement;
                    while (parent) {
                        if (parent.tagName.toLowerCase() === 'label') {
                            const labelText = parent.textContent;
                            if (isValidText(labelText)) return true;
                        }
                        parent = parent.parentElement;
                    }

                    return false;
                };

                const summary = {};
                let totalMissing = 0;
                let missingList = [];

                for (const type of ['text','checkbox','radio','dropdown']) {
                    const allControls = controls[type];
                    const labeled = allControls.filter(labelCheck);
                    summary[type] = {
                        total: allControls.length,
                        labeled: labeled.length,
                        missing: allControls.length - labeled.length,
                        elements: allControls,
                        missingElements: allControls.filter(c => !labelCheck(c)),
                    };
                    totalMissing += summary[type].missing;
                }

                return { summary, totalMissing };
            }

            function renderAnalysis(results) {
                const { summary, totalMissing } = results;
                const tableRows = Object.entries(summary).map(([key, vals]) => {
                    return `<tr><td>${key}</td><td>${vals.total}</td><td>${vals.labeled}</td><td>${vals.missing}</td></tr>`;
                }).join('');

                let html = `<div><table style="width:100%;border-collapse:collapse;"><thead><tr><th style="text-align:left;border-bottom:1px solid #ddd;padding:6px;">Field type</th><th style="text-align:left;border-bottom:1px solid #ddd;padding:6px;">Total</th><th style="text-align:left;border-bottom:1px solid #ddd;padding:6px;">Labeled</th><th style="text-align:left;border-bottom:1px solid #ddd;padding:6px;">Missing</th></tr></thead><tbody>${tableRows}</tbody></table></div>`;

                if (totalMissing === 0) {
                    html += '<p style="margin-top:12px;color:#2d7a2d;font-weight:600;">All fields have labels.</p>';
                    step3NextBtn.disabled = false;
                    step3NextBtn.onclick = function() {
                        alert('Proceeding to the next step...');
                    };
                } else {
                    html += '<p style="margin-top:12px;color:#a00;font-weight:600;">Some fields are missing proper labels.</p>';
                    const missingItems = [];
                    Object.entries(summary).forEach(([key, vals]) => {
                        if (vals.missing > 0) {
                            const names = vals.missingElements.map((el, idx) => {
                                const desc = el.outerHTML.replace(/\s+/g,' ').trim();
                                return `<li>${key} ${idx+1}: ${desc}</li>`;
                            }).join('');
                            missingItems.push(`<h4 style="margin:8px 0 4px 0;">${key} missing</h4><ul style="margin:0 0 8px 16px;">${names}</ul>`);
                        }
                    });
                    html += missingItems.join('');

                    modalFooter.innerHTML = `
                        <button id="addTooltipsBtn" class="modal-btn-primary">Add missing tooltips</button>
                        <button id="cancelBtn" class="modal-btn-secondary">Cancel</button>
                    `;

                    document.getElementById('addTooltipsBtn').addEventListener('click', function() {
                        alert('Please add missing labels in your source HTML and re-run analysis.');
                    });
                    document.getElementById('cancelBtn').addEventListener('click', function() {
                        a11yModal.classList.remove('active');
                        a11yModal.setAttribute('aria-hidden', 'true');
                        a11yBtn.focus();
                    });

                    step3NextBtn.disabled = true;
                }

                analysisOutput.innerHTML = html;
            }

            document.getElementById('uploadHtmlBtn').addEventListener('click', function() {
                const html = htmlInput.value;
                if (!html.trim()) {
                    analysisOutput.innerHTML = '<p style="color:#a00;">Please paste HTML code to analyze.</p>';
                    return;
                }
                const results = inspectHtml(html);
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
