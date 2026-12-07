/* Add standalone Microbiology study resources under the second shifting. */
(function () {
  'use strict';

  function makeLink(url, title, description) {
    var link = document.createElement('a');
    link.href = url;
    link.className = 'topicCard lessonButton';
    link.style.cssText = 'display:flex;text-decoration:none;box-sizing:border-box;width:100%';
    link.innerHTML = '<span class="lessonGlyph" aria-hidden="true">✦</span>' +
      '<span class="bmsomLessonTitleText"><strong class="topicLabel"></strong>' +
      '<small class="bmsomTopicCounts"></small></span>';
    link.querySelector('.topicLabel').textContent = title;
    link.querySelector('.bmsomTopicCounts').textContent = description;
    return link;
  }

  var resources = [
    makeLink('/microbiology-2nd-shifting-reviewer.html', '2nd Shifting Exam Reviewer',
      'Physicians Survival Guide · Batches 2024–2028'),
    makeLink('/microbiology-2nd-shifting-samplex.html#quiz', '2nd Shifting Samplex Quiz',
      'Custom quizzes · Browse questions · Track progress')
  ];

  function syncResources() {
    var title = document.getElementById('topicListTitle');
    var shift = title && title.textContent.trim() === 'Microbiology' &&
      document.querySelector('#topicList > [data-shift-heading="2"]');
    if (!shift) {
      resources.forEach(function (link) { link.remove(); });
      return;
    }

    var previous = shift;
    var hidden = shift.hidden || shift.style.display === 'none';
    var display = hidden ? 'none' : 'flex';
    resources.forEach(function (link) {
      if (previous.nextElementSibling !== link) previous.after(link);
      if (link.hidden !== hidden) link.hidden = hidden;
      if (link.style.display !== display) link.style.display = display;
      previous = link;
    });
  }

  var panel = document.getElementById('topicListStep');
  if (!panel) return;
  var observer = new MutationObserver(syncResources);
  observer.observe(panel, { childList: true, subtree: true, characterData: true, attributes: true,
    attributeFilter: ['hidden', 'style', 'class'] });
  syncResources();
})();
