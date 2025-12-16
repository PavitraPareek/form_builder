// ---------------- Admin Form Builder ----------------
let fields = [];

function addField() {
  const label = document.getElementById("fieldLabel").value.trim();
  const type = document.getElementById("fieldType").value;
  const rawOptions = document.getElementById("fieldOptions").value;

  if (!label) {
    alert("Field label is required");
    return;
  }

  const options =
    type === "text"
      ? []
      : rawOptions.split(",").map(o => o.trim()).filter(Boolean);

  if (type !== "text" && options.length === 0) {
    alert("Options are required");
    return;
  }

  const field = {
    id: label.toLowerCase().replace(/\s+/g, "_"),
    label,
    type,
    options,
    required: true
  };

  fields.push(field);

  document.getElementById("fieldsContainer").innerHTML +=
    `<div class="field-item">${label} (${type})</div>`;

  document.getElementById("fieldLabel").value = "";
  document.getElementById("fieldOptions").value = "";
}

async function submitForm() {
  const title = document.getElementById("formTitle").value.trim();

  if (!title || fields.length === 0) {
    alert("Please enter form title and add at least one field");
    return;
  }

  const form = {
    title,
    fields,
    style: {
      color: "#333",
      font: "Arial, sans-serif",
      layout: "vertical"
    }
  };

  try {
    await fetch("http://localhost:5000/api/forms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form)
    });

    alert("Form Created Successfully!");
    fields = [];
    document.getElementById("formTitle").value = "";
    document.getElementById("fieldsContainer").innerHTML = "";
  } catch (err) {
    console.error(err);
    alert("Error creating form");
  }
}

// ---------------- User Side ----------------
async function loadForms() {
  const res = await fetch("http://localhost:5000/api/forms");
  const forms = await res.json();
  const list = document.getElementById("formsList");

  list.innerHTML = "";
  forms.forEach(form => {
    const btn = document.createElement("button");
    btn.textContent = form.title;
    btn.onclick = () => renderForm(form);
    list.appendChild(btn);
  });
}

function renderForm(form) {
  const container = document.getElementById("formContainer");

  // Apply saved styles (CSS still controls UI)
  container.style.color = form.style?.color || "#333";
  container.style.fontFamily = form.style?.font || "Arial, sans-serif";

  container.innerHTML = `<h3>${form.title}</h3>`;
  const formElem = document.createElement("div");

  form.fields.forEach(f => {
    const div = document.createElement("div");

    const label = document.createElement("label");
    label.textContent = f.label;
    div.appendChild(label);

    if (f.type === "text") {
      const input = document.createElement("input");
      input.type = "text";
      input.id = f.id;
      div.appendChild(input);
    }

    if (f.type === "dropdown") {
      const select = document.createElement("select");
      select.id = f.id;
      f.options.forEach(o => {
        const opt = document.createElement("option");
        opt.value = o;
        opt.textContent = o;
        select.appendChild(opt);
      });
      div.appendChild(select);
    }

    if (f.type === "radio" || f.type === "checkbox") {
      f.options.forEach(o => {
        const optionLabel = document.createElement("label");
        const input = document.createElement("input");
        input.type = f.type;
        input.name = f.id;
        input.value = o;
        optionLabel.appendChild(input);
        optionLabel.appendChild(document.createTextNode(o));
        div.appendChild(optionLabel);
      });
    }

    formElem.appendChild(div);
  });

  const submitBtn = document.createElement("button");
  submitBtn.textContent = "Submit";

  submitBtn.onclick = async () => {
    const answers = {};

    form.fields.forEach(f => {
      if (f.type === "text" || f.type === "dropdown") {
        answers[f.label] = document.getElementById(f.id).value;
      }

      if (f.type === "radio") {
        const selected = document.querySelector(
          `input[name="${f.id}"]:checked`
        );
        answers[f.label] = selected ? selected.value : "";
      }

      if (f.type === "checkbox") {
        answers[f.label] = Array.from(
          document.querySelectorAll(`input[name="${f.id}"]:checked`)
        ).map(i => i.value);
      }
    });

    try {
      await fetch(
        `http://localhost:5000/api/forms/${form._id}/responses`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers })
        }
      );

      alert("Response Submitted!");
      container.innerHTML = "";
      loadForms();
    } catch (err) {
      console.error(err);
      alert("Error submitting response");
    }
  };

  formElem.appendChild(submitBtn);
  container.appendChild(formElem);
}

window.onload = loadForms;
