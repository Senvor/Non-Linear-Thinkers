// Pointer-based drag that works with mouse and touch. A tap (no real movement)
// is left to the element's normal click handler, so tap-to-use still works.

export function draggable(el, { targets, onDrop }) {
  let start = null;
  let dragging = false;
  let over = null;

  const targetAt = (x, y) => {
    const hit = document.elementFromPoint(x, y);
    return hit ? targets().find(t => t.contains(hit)) || null : null;
  };

  el.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    dragging = false;
  });

  el.addEventListener("pointermove", e => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!dragging && Math.hypot(dx, dy) > 8) {
      dragging = true;
      try { el.setPointerCapture(e.pointerId); } catch (_) { /* ignore */ }
      el.classList.add("dragging");
    }
    if (!dragging) return;
    e.preventDefault();
    el.style.transform = `translate(${dx}px, ${dy}px) rotate(-2deg)`;
    el.style.pointerEvents = "none";
    const t = targetAt(e.clientX, e.clientY);
    el.style.pointerEvents = "";
    if (t !== over) {
      over?.classList.remove("drop-over");
      t?.classList.add("drop-over");
      over = t;
    }
  });

  const end = e => {
    if (!start) return;
    if (dragging) {
      el.style.pointerEvents = "none";
      const t = targetAt(e.clientX, e.clientY);
      el.style.pointerEvents = "";
      el.classList.remove("dragging");
      el.style.transform = "";
      over?.classList.remove("drop-over");
      over = null;
      // swallow the click that follows a drag
      const swallow = ev => { ev.stopImmediatePropagation(); ev.preventDefault(); };
      el.addEventListener("click", swallow, { capture: true, once: true });
      setTimeout(() => { el.removeEventListener("click", swallow, { capture: true }); dragging = false; }, 60);
      if (t) onDrop(t);
    }
    start = null;
  };
  el.addEventListener("pointerup", end);
  el.addEventListener("pointercancel", () => {
    el.classList.remove("dragging");
    el.style.transform = "";
    over?.classList.remove("drop-over");
    over = null;
    start = null;
    dragging = false;
  });
}
