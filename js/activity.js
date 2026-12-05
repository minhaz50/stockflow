function renderActivity() {
  let activity = "<h2>Activity log</h2>";
  if (data.logs.length === 0) {
    activity += '<p class="empty">No activity yet.</p>';
  } else {
    activity +=
      '<div class="table-wrap"><table><tr><th>When</th><th>Activity</th></tr>';
    for (const log of data.logs) {
      activity +=
        "<tr><td>" + log.time + "</td><td>" + safe(log.text) + "</td></tr>";
    }
    activity += "</table></div>";
  }
  document.getElementById("page-activity").innerHTML = activity;
}
