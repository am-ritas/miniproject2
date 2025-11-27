class Course {
    constructor(data) {
        this.id = data.id;
        this.title = data.title;
        this.department = data.department;
        this.level = data.level;
        this.credits = data.credits;
        this.instructor = data.instructor;
        this.semester = data.semester;
        this.description = data.description;
    }

    summary() {
        return `${this.id} – ${this.title}`;
    }
}

let allCourses = [];
let shownCourses = [];
let selectedId = null;

function $(id) {
    return document.getElementById(id);
}

function semesterKey(s) {
    const [season, year] = s.split(" ");
    const order = { Winter: 1, Spring: 2, Summer: 3, Fall: 4 };
    return parseInt(year) * 10 + order[season];
}

function populate(select, values, label) {
    select.innerHTML = `<option value="">All ${label}s</option>`;
    values.sort().forEach(v => {
        const opt = document.createElement("option");
        opt.value = v;
        opt.textContent = v;
        select.appendChild(opt);
    });
}

function buildDropdowns(courses) {
    populate($("departmentFilter"), [...new Set(courses.map(c => c.department))], "Department");
    populate($("levelFilter"), [...new Set(courses.map(c => c.level))], "Level");
    populate($("creditsFilter"), [...new Set(courses.map(c => c.credits))], "Credit");
    populate($("instructorFilter"), [...new Set(courses.map(c => c.instructor))], "Instructor");
}

function applyFilters() {
    const d = $("departmentFilter").value;
    const l = $("levelFilter").value;
    const c = $("creditsFilter").value;
    const i = $("instructorFilter").value;
    const s = $("sortSelect").value;

    let result = allCourses.filter(course => {
        if (d && course.department !== d) return false;
        if (l && String(course.level) !== l) return false;
        if (c && String(course.credits) !== c) return false;
        if (i && course.instructor !== i) return false;
        return true;
    });

    if (s === "title-asc") result.sort((a, b) => a.title.localeCompare(b.title));
    if (s === "title-desc") result.sort((a, b) => b.title.localeCompare(a.title));
    if (s === "id-asc") result.sort((a, b) => a.id.localeCompare(b.id));
    if (s === "id-desc") result.sort((a, b) => b.id.localeCompare(a.id));
    if (s === "semester-asc") result.sort((a, b) => semesterKey(a.semester) - semesterKey(b.semester));
    if (s === "semester-desc") result.sort((a, b) => semesterKey(b.semester) - semesterKey(a.semester));

    shownCourses = result;
    renderList();
}

function renderList() {
    const list = $("courseList");
    list.innerHTML = "";

    if (!shownCourses.length) {
        const li = document.createElement("li");
        li.className = "course-empty";
        li.textContent = "No courses found.";
        list.appendChild(li);
        return;
    }

    shownCourses.forEach(course => {
        const li = document.createElement("li");
        li.className = "course-item";
        if (course.id === selectedId) li.classList.add("selected");

        li.innerHTML = `
            <div class="course-title">${course.summary()}</div>
            <div class="course-meta">
                <span>${course.department}</span>
                <span>Level ${course.level}</span>
                <span>${course.semester}</span>
                <span>${course.credits} credits</span>
            </div>
        `;

        li.onclick = () => {
            selectedId = course.id;
            showDetails(course);
            renderList();
        };

        list.appendChild(li);
    });
}

function showDetails(course) {
    $("courseDetails").innerHTML = `
        <h3>${course.title}</h3>
        <p>ID: ${course.id}</p>
        <p>Department: ${course.department}</p>
        <p>Level: ${course.level}</p>
        <p>Credits: ${course.credits}</p>
        <p>Instructor: ${course.instructor}</p>
        <p>Semester: ${course.semester}</p>
        <p>Description:</p>
        <p>${course.description}</p>
    `;
}

function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;

    const r = new FileReader();
    r.onload = () => {
        try {
            const data = JSON.parse(r.result).map(c => new Course(c));
            allCourses = data;
            buildDropdowns(allCourses);
            applyFilters();
            $("errorBox").style.display = "none";
        } catch {
            $("errorBox").textContent = "Invalid JSON file format.";
            $("errorBox").style.display = "block";
        }
    };
    r.readAsText(file);
}

document.addEventListener("DOMContentLoaded", () => {
    $("fileInput").addEventListener("change", handleFile);
    $("departmentFilter").addEventListener("change", applyFilters);
    $("levelFilter").addEventListener("change", applyFilters);
    $("creditsFilter").addEventListener("change", applyFilters);
    $("instructorFilter").addEventListener("change", applyFilters);
    $("sortSelect").addEventListener("change", applyFilters);

    renderList();
});
