import frappe
from datetime import datetime, timedelta

@frappe.whitelist()
def get_project_tasks(project):
    tasks = frappe.get_all(
        "Task",
        filters={"project": project},
        fields=["name", "subject", "exp_start_date", "exp_end_date", 
                "progress", "parent_task", "status"]
    )

    gantt_tasks = []
    gantt_links = []

    for i, task in enumerate(tasks):
        start = task.exp_start_date or datetime.today().date()
        end = task.exp_end_date or (start + timedelta(days=1))

        gantt_tasks.append({
            "id": task.name,
            "text": task.subject,
            "start_date": str(start),
            "end_date": str(end),
            "progress": (task.progress or 0) / 100,
            "parent": task.parent_task or 0,
            "frappe_name": task.name,
            "open": True
        })

    return {
        "data": gantt_tasks,
        "links": gantt_links
    }

@frappe.whitelist()
def update_task(task_name, start_date, end_date, progress):
    task = frappe.get_doc("Task", task_name)
    task.exp_start_date = start_date
    task.exp_end_date = end_date
    task.progress = float(progress) * 100
    task.save()
    frappe.db.commit()
    return {"status": "ok"}
