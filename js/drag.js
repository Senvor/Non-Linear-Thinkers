// Pointer-based drag that works with mouse and touch. A tap (no real movement)
// is left to the element's normal click handler, so tap-to-use still works.
// Once a press starts on the element, its moves and release are followed on the
// whole window, so a fast drag that leaves the card on its first move still works,
// and a release elsewhere never leaves a stale press behind.

export function draggable(el, { targets, onDrop }) {
  let start = null;
  let dragging = false;
  let over = null;

  const targetAt = (x, y) => {
    el.style.pointerEvents = "none";
    const hit = document.elementFromPoint(x, y);
    el.style.pointerEvents = "";
    return hit ? targets().find(t => t.contains(hit)) || null : null;
  };

  const setOver = t => {
    if (t === over) return;
    over?.classList.remove("drop-over");
    t?.classList.add("drop-over");
    over = t;
  };

  const reset = () => {
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", end);
    removeEventListener("pointercancel", cancel);
    el.classList.remove("dragging");
    el.style.transform = "";
    setOver(null);
    start = null;
  };

  function move(e) {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (!dragging && Math.hypot(dx, dy) > 8) {
      dragging = true;
      el.classList.add("dragging");
    }
    if (!dragging) return;
    e.preventDefault();
    el.style.transform = `translate(${dx}px, ${dy}px) rotate(-2deg)`;
    setOver(targetAt(e.clientX, e.clientY));
  }

  function end(e) {
    if (!start || e.pointerId !== start.id) return;
    const wasDragging = dragging;
    const t = wasDragging ? targetAt(e.clientX, e.clientY) : null;
    reset();
    if (!wasDragging) return;
    // swallow the click that follows a drag
    const swallow = ev => { ev.stopImmediatePropagation(); ev.preventDefault(); };
    addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => { removeEventListener("click", swallow, { capture: true }); dragging = false; }, 60);
    if (t && !el.disabled) onDrop(t);
  }

  function cancel(e) {
    if (!start || e.pointerId !== start.id) return;
    reset();
    dragging = false;
  }

  el.addEventListener("pointerdown", e => {
    if (e.button !== 0 || el.disabled) return;
    if (start) reset();
    start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    dragging = false;
    addEventListener("pointermove", move, { passive: false });
    addEventListener("pointerup", end);
    addEventListener("pointercancel", cancel);
  });
}
