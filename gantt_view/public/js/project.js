frappe.ui.form.on("Project", {
  refresh: function (frm) {
    if (!document.getElementById("dhtmlxgantt-css")) {
      const link = document.createElement("link");
      link.id = "dhtmlxgantt-css";
      link.rel = "stylesheet";
      link.href = "https://cdn.dhtmlx.com/gantt/edge/dhtmlxgantt.css";
      document.head.appendChild(link);
    }

    if (!window.gantt) {
      const script = document.createElement("script");
      script.src = "https://cdn.dhtmlx.com/gantt/edge/dhtmlxgantt.js";
      script.onload = () => init_gantt(frm);
      document.head.appendChild(script);
    } else {
      init_gantt(frm);
    }
  }
});

function init_gantt(frm) {
  const wrapper = frm.fields_dict.custom_gantt.$wrapper;
  wrapper.html('<div id="gantt_container" style="width:100%;height:500px;"></div>');

  gantt.config.date_format = "%Y-%m-%d";
  gantt.config.columns = [
    { name: "text", label: "Tâche", width: 200, tree: true },
    { name: "start_date", label: "Début", width: 100, align: "center" },
    { name: "duration", label: "Durée", width: 60, align: "center" },
    { name: "progress", label: "%", width: 50, align: "center" }
  ];

  gantt.init("gantt_container");

  frappe.call({
    method: "gantt_view.api.get_project_tasks",
    args: { project: frm.doc.name },
    callback: function (r) {
      if (r.message) gantt.parse(r.message);
    }
  });

  gantt.attachEvent("onAfterTaskUpdate", function (id, task) {
    frappe.call({
      method: "gantt_view.api.update_task",
      args: {
        task_name: task.frappe_name,
        start_date: task.start_date,
        end_date: task.end_date,
        progress: task.progress
      }
    });
  });
}
