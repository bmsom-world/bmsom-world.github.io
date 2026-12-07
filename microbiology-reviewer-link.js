/* Add the standalone reviewer under Microbiology's second shifting. */
(function () {
  'use strict';

  var reviewer = document.createElement('a');
  reviewer.href = '/microbiology-2nd-shifting-reviewer.html';
  reviewer.className = 'topicCard lessonButton';
  reviewer.style.cssText = 'display:flex;text-decoration:none;box-sizing:border-box;width:100%';
  reviewer.innerHTML = '<span class="lessonGlyph" aria-hidden="true">✦</span>' +
    '<span class="bmsomLessonTitleText"><strong class="topicLabel">2nd Shifting Exam Reviewer</strong>' +
    '<small class="bmsomTopicCounts">Physicians Survival Guide · Batches 2024–2028</small></span>';

  function syncReviewer() {
    var title = document.getElementById('topicListTitle');
    var shift = title && title.textContent.trim() === 'Microbiology' &&
      document.querySelector('#topicList > [data-shift-heading="2"]');
    if (!shift) {
      reviewer.remove();
      return;
    }
    if (shift.nextElementSibling !== reviewer) shift.after(reviewer);
    var hidden = shift.hidden || shift.style.display === 'none';
    if (reviewer.hidden !== hidden) reviewer.hidden = hidden;
    var display = hidden ? 'none' : 'flex';
    if (reviewer.style.display !== display) reviewer.style.display = display;
  }

  var panel = document.getElementById('topicListStep');
  if (!panel) return;
  var observer = new MutationObserver(syncReviewer);
  observer.observe(panel, { childList: true, subtree: true, characterData: true, attributes: true,
    attributeFilter: ['hidden', 'style', 'class'] });
  syncReviewer();
})();
