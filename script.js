document.addEventListener('DOMContentLoaded', () => {
    // Destructure jsPDF for convenience
    const { jsPDF } = window.jspdf;

    // --- DOM ELEMENT SELECTORS ---
    const form = document.getElementById('resume-form');
    const resumePreview = document.getElementById('resume-preview');
    const templateSwitcher = document.getElementById('template-switcher');
    const exportPdfBtn = document.getElementById('export-pdf');
    const saveDraftBtn = document.getElementById('save-draft');
    const loadDraftBtn = document.getElementById('load-draft');

    const addEducationBtn = document.getElementById('add-education');
    const educationEntries = document.getElementById('education-entries');

    const addWorkBtn = document.getElementById('add-work');
    const workEntries = document.getElementById('work-entries');

    const suggestionsOutput = document.getElementById('suggestions-output');

    // --- INITIAL STATE ---
    let educationCount = 0;
    let workCount = 0;

    // --- DYNAMIC FORM SECTION CREATION ---

    const createEducationEntry = (id) => {
        const entryDiv = document.createElement('div');
        entryDiv.className = 'grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 p-4 border border-gray-200 rounded';
        entryDiv.id = `education-entry-${id}`;
        entryDiv.innerHTML = `
            <input type="text" placeholder="Degree (e.g., B.S. in Computer Science)" class="p-2 border rounded w-full col-span-2 education-degree">
            <input type="text" placeholder="University/School" class="p-2 border rounded w-full education-school">
            <input type="text" placeholder="Start Year - End Year" class="p-2 border rounded w-full education-years">
            <button type="button" class="remove-btn bg-red-500 text-white p-2 rounded col-span-2 w-full md:w-auto">Remove</button>
        `;
        educationEntries.appendChild(entryDiv);
        entryDiv.querySelector('.remove-btn').addEventListener('click', () => entryDiv.remove());
    };

    const createWorkEntry = (id) => {
        const entryDiv = document.createElement('div');
        entryDiv.className = 'grid grid-cols-1 gap-4 mb-4 p-4 border border-gray-200 rounded';
        entryDiv.id = `work-entry-${id}`;
        entryDiv.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder="Job Title" class="p-2 border rounded w-full work-title">
                <input type="text" placeholder="Company" class="p-2 border rounded w-full work-company">
                <input type="text" placeholder="Location" class="p-2 border rounded w-full work-location">
                <input type="text" placeholder="Start Year - End Year" class="p-2 border rounded w-full work-years">
            </div>
            <textarea placeholder="Describe your responsibilities and achievements..." class="p-2 border rounded w-full h-32 work-description"></textarea>
            <button type="button" class="remove-btn bg-red-500 text-white p-2 rounded w-full md:w-auto">Remove</button>
        `;
        workEntries.appendChild(entryDiv);
        entryDiv.querySelector('.remove-btn').addEventListener('click', () => entryDiv.remove());
    };

    // --- RENDER PREVIEW ---

    const renderPreview = () => {
        const data = getFormData();
        const template = templateSwitcher.value;
        let html = '';

        if (template === 'template1') {
            html = `
                <div class="template1 p-4">
                    <h1 class="name">${data.name}</h1>
                    <p class="title">${data.title}</p>
                    <div class="contact-info">
                        ${data.email ? `<span><i class="fas fa-envelope mr-2"></i>${data.email}</span>` : ''}
                        ${data.phone ? `<span><i class="fas fa-phone mr-2"></i>${data.phone}</span>` : ''}
                        ${data.location ? `<span><i class="fas fa-map-marker-alt mr-2"></i>${data.location}</span>` : ''}
                        ${data.linkedin ? `<span><i class="fab fa-linkedin mr-2"></i><a href="${data.linkedin}" target="_blank">${data.linkedin}</a></span>` : ''}
                    </div>

                    ${data.education.length > 0 ? '<h2>Education</h2>' : ''}
                    ${data.education.map(edu => `
                        <div class="entry">
                            <div class="entry-header"><span>${edu.degree}</span> <span>${edu.years}</span></div>
                            <div class="entry-subheader">${edu.school}</div>
                        </div>
                    `).join('')}

                    ${data.work.length > 0 ? '<h2>Work Experience</h2>' : ''}
                    ${data.work.map(job => `
                        <div class="entry">
                            <div class="entry-header"><span>${job.title} at ${job.company}</span> <span>${job.years}</span></div>
                            <div class="entry-subheader">${job.location}</div>
                            <ul class="entry-details">${job.description.split('\n').map(line => `<li>${line}</li>`).join('')}</ul>
                        </div>
                    `).join('')}

                    ${data.skills ? '<h2>Skills</h2>' : ''}
                    <ul class="skills-list">
                        ${data.skills.split(',').map(skill => `<li class="skill-item">${skill.trim()}</li>`).join('')}
                    </ul>
                </div>
            `;
        } else if (template === 'template2') {
            html = `
                <div class="template2 p-8">
                    <div class="header">
                        <h1 class="name">${data.name}</h1>
                        <p class="title">${data.title}</p>
                        <div class="contact-info">
                             ${data.email ? `<span><a href="mailto:${data.email}">${data.email}</a></span>` : ''}
                             ${data.phone ? `<span>&bull; ${data.phone}</span>` : ''}
                             ${data.location ? `<span>&bull; ${data.location}</span>` : ''}
                             ${data.linkedin ? `<span>&bull; <a href="${data.linkedin}" target="_blank">LinkedIn</a></span>` : ''}
                        </div>
                    </div>

                    ${data.education.length > 0 ? '<h2>Education</h2>' : ''}
                    ${data.education.map(edu => `
                        <div class="entry">
                            <p class="entry-header">${edu.degree}</p>
                            <p class="entry-subheader">${edu.school} | ${edu.years}</p>
                        </div>
                    `).join('')}

                    ${data.work.length > 0 ? '<h2>Work Experience</h2>' : ''}
                    ${data.work.map(job => `
                        <div class="entry">
                            <p class="entry-header">${job.title}</p>
                            <p class="entry-subheader">${job.company}, ${job.location} | ${job.years}</p>
                            <ul class="entry-details">${job.description.split('\n').map(line => `<li>${line}</li>`).join('')}</ul>
                        </div>
                    `).join('')}

                    ${data.skills ? '<h2>Skills</h2>' : ''}
                    <div class="skills-list">
                        ${data.skills.split(',').map(skill => `<span class="skill-item">${skill.trim()}</span>`).join('')}
                    </div>
                </div>
            `;
        }
        resumePreview.innerHTML = html;
    };

    // --- FORM DATA GATHERING ---

    const getFormData = () => {
        const educationData = Array.from(document.querySelectorAll('#education-entries .grid')).map(entry => ({
            degree: entry.querySelector('.education-degree').value,
            school: entry.querySelector('.education-school').value,
            years: entry.querySelector('.education-years').value,
        }));

        const workData = Array.from(document.querySelectorAll('#work-entries .grid')).map(entry => ({
            title: entry.querySelector('.work-title').value,
            company: entry.querySelector('.work-company').value,
            location: entry.querySelector('.work-location').value,
            years: entry.querySelector('.work-years').value,
            description: entry.querySelector('.work-description').value,
        }));

        return {
            name: document.getElementById('name').value,
            title: document.getElementById('title').value,
            email: document.getElementById('email').value,
            phone: document.getElementById('phone').value,
            location: document.getElementById('location').value,
            linkedin: document.getElementById('linkedin').value,
            skills: document.getElementById('skills').value,
            education: educationData,
            work: workData,
        };
    };

    const setFormData = (data) => {
        document.getElementById('name').value = data.name || '';
        document.getElementById('title').value = data.title || '';
        document.getElementById('email').value = data.email || '';
        document.getElementById('phone').value = data.phone || '';
        document.getElementById('location').value = data.location || '';
        document.getElementById('linkedin').value = data.linkedin || '';
        document.getElementById('skills').value = data.skills || '';

        educationEntries.innerHTML = '';
        educationCount = 0;
        data.education.forEach(edu => {
            addEducationBtn.click();
            const entry = document.getElementById(`education-entry-${educationCount}`);
            entry.querySelector('.education-degree').value = edu.degree;
            entry.querySelector('.education-school').value = edu.school;
            entry.querySelector('.education-years').value = edu.years;
        });

        workEntries.innerHTML = '';
        workCount = 0;
        data.work.forEach(job => {
            addWorkBtn.click();
            const entry = document.getElementById(`work-entry-${workCount}`);
            entry.querySelector('.work-title').value = job.title;
            entry.querySelector('.work-company').value = job.company;
            entry.querySelector('.work-location').value = job.location;
            entry.querySelector('.work-years').value = job.years;
            entry.querySelector('.work-description').value = job.description;
        });
    };

    // --- EVENT LISTENERS ---

    form.addEventListener('input', renderPreview);
    templateSwitcher.addEventListener('change', renderPreview);

    addEducationBtn.addEventListener('click', () => {
        educationCount++;
        createEducationEntry(educationCount);
    });

    addWorkBtn.addEventListener('click', () => {
        workCount++;
        createWorkEntry(workCount);
    });

    // --- LOCAL STORAGE ---

    saveDraftBtn.addEventListener('click', () => {
        const data = getFormData();
        localStorage.setItem('resumeDraft', JSON.stringify(data));
        alert('Draft saved!');
    });

    loadDraftBtn.addEventListener('click', () => {
        const draft = localStorage.getItem('resumeDraft');
        if (draft) {
            setFormData(JSON.parse(draft));
            renderPreview();
            alert('Draft loaded!');
        } else {
            alert('No saved draft found.');
        }
    });

    // --- PDF EXPORT ---

    exportPdfBtn.addEventListener('click', () => {
        const preview = document.getElementById('resume-preview');
        const scale = 2; // Increase scale for better quality

        html2canvas(preview, {
            scale: scale,
            useCORS: true,
            logging: true,
            width: preview.offsetWidth,
            height: preview.offsetHeight,
            windowWidth: document.documentElement.offsetWidth,
            windowHeight: document.documentElement.offsetHeight
        }).then(canvas => {
            const imgData = canvas.toDataURL('image/png');
            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'pt',
                format: 'a4'
            });
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const canvasWidth = canvas.width;
            const canvasHeight = canvas.height;
            const ratio = canvasHeight / canvasWidth;
            const height = pdfWidth * ratio;

            pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, height < pdfHeight ? height : pdfHeight);
            pdf.save('resume.pdf');
        }).catch(err => {
            console.error("Error exporting to PDF:", err);
            alert("Sorry, there was an error exporting to PDF. Check the console for details.");
        });
    });

    // --- AI SUGGESTIONS (MOCK) ---

    workEntries.addEventListener('focusin', (e) => {
        if (e.target.classList.contains('work-description')) {
            const description = e.target.value;
            getAISuggestions(description, e.target);
        }
    });

    async function getAISuggestions(description, targetTextarea) {
        suggestionsOutput.innerHTML = '<p class="text-gray-500">Generating suggestions...</p>';

        // --- START: MOCK AI RESPONSE ---
        // In a real application, you would make an API call here.
        const mockSuggestions = [
            `Spearheaded a project that resulted in a 15% increase in user engagement.`,
            `Collaborated with cross-functional teams to design and implement new features.`,
            `Optimized application performance, reducing load times by 30%.`,
            `Mentored junior developers and conducted code reviews to maintain code quality.`
        ];

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        suggestionsOutput.innerHTML = '';
        if (mockSuggestions.length > 0) {
            mockSuggestions.forEach(suggestion => {
                const p = document.createElement('p');
                p.textContent = suggestion;
                p.className = 'p-2 rounded cursor-pointer hover:bg-gray-200 suggestion-item';
                p.onclick = () => {
                    targetTextarea.value = suggestion;
                    renderPreview(); // Update preview after applying suggestion
                };
                suggestionsOutput.appendChild(p);
            });
        } else {
            suggestionsOutput.innerHTML = '<p class="text-gray-500">No suggestions available at the moment.</p>';
        }
        // --- END: MOCK AI RESPONSE ---

        /*
        // --- START: REAL OPENAI API CALL (EXAMPLE) ---
        const API_KEY = 'YOUR_OPENAI_API_KEY'; // <-- IMPORTANT: Replace with your actual key
        const API_URL = 'https://api.openai.com/v1/chat/completions';

        const prompt = `Rewrite the following resume description to be more impactful and professional. Provide 3-4 variations.\n\nOriginal: "${description}"\n\nSuggestions:`;

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${API_KEY}`
                },
                body: JSON.stringify({
                    model: 'gpt-3.5-turbo',
                    messages: [{ role: 'user', content: prompt }],
                    max_tokens: 150,
                    n: 1,
                    stop: null,
                    temperature: 0.7
                })
            });

            if (!response.ok) {
                throw new Error(`API request failed with status ${response.status}`);
            }

            const data = await response.json();
            const suggestions = data.choices[0].message.content.trim().split('\n').filter(s => s);

            suggestionsOutput.innerHTML = '';
            if (suggestions.length > 0) {
                 suggestions.forEach(suggestion => {
                    const p = document.createElement('p');
                    p.textContent = suggestion.replace(/^- /, ''); // Clean up bullet points
                    p.className = 'p-2 rounded cursor-pointer hover:bg-gray-200 suggestion-item';
                    p.onclick = () => {
                        targetTextarea.value = p.textContent;
                        renderPreview();
                    };
                    suggestionsOutput.appendChild(p);
                });
            } else {
                 suggestionsOutput.innerHTML = '<p class="text-gray-500">Could not generate suggestions.</p>';
            }

        } catch (error) {
            console.error('Error fetching AI suggestions:', error);
            suggestionsOutput.innerHTML = '<p class="text-red-500">Failed to get suggestions. Please check your API key and network.</p>';
        }
        // --- END: REAL OPENAI API CALL ---
        */
    }

    // --- INITIAL LOAD ---
    addEducationBtn.click(); // Start with one education entry
    addWorkBtn.click(); // Start with one work entry
    const savedDraft = localStorage.getItem('resumeDraft');
    if (savedDraft) {
        setFormData(JSON.parse(savedDraft));
    }
    renderPreview(); // Initial render
});
