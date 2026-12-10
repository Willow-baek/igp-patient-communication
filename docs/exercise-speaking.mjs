const patterns = [
  {
    cue: '운동 시작하기',
    template: 'Let’s try a ___ together.',
    explanation: '환자와 첫 동작을 함께 할 때 써요. 빈칸에 운동 이름을 넣어요.',
    example: 'Let’s try a squat together.'
  },
  {
    cue: '움직이는 동안 자세 잡아주기',
    template: 'Keep ___ as you ___.',
    explanation: '첫 빈칸에는 유지할 자세를, 두 번째 빈칸에는 환자가 할 동작을 넣어요.',
    example: 'Keep <strong>your heels on the floor</strong> as you <strong>lower yourself down</strong>.'
  },
  {
    cue: '근육이 쓰이는지 확인하기',
    template: 'Can you feel your ___ working?',
    explanation: '동작 중이나 직후에 어느 부위에 힘이 들어가는지 물어요.',
    example: 'Can you feel your thigh muscles working?'
  }
];

const exercises = [
  {
    id: 'glute-bridge',
    name: 'Glute Bridge',
    korean: '브릿지',
    alt: '무릎을 굽혀 누운 자세에서 두 발바닥을 바닥에 붙인 채 엉덩이를 들어 올립니다.',
    frames: ['Let’s try a ___ together.', 'Keep your feet ___ as you ___.', 'Can you feel your ___ working?'],
    hints: ['브릿지', '발바닥을 바닥에 붙인 채 / 엉덩이를 들어 올리기', '엉덩이 근육'],
    answers: ['Let’s try a glute bridge together.', 'Keep <strong>your feet flat on the floor</strong> as you <strong>lift your hips</strong>.', 'Can you feel your glutes working?']
  },
  {
    id: 'heel-raise',
    image: 'heel-raise-supported',
    name: 'Heel Raise',
    korean: '뒤꿈치 들기',
    alt: '벽에 손끝을 가볍게 댄 채 무릎을 펴고, 들었던 뒤꿈치를 바닥으로 내립니다.',
    frames: ['Let’s try a ___ together.', 'Keep your knees ___ as you ___.', 'Can you feel your ___ working?'],
    hints: ['뒤꿈치 들기', '무릎을 편 채 / 뒤꿈치를 천천히 내리기', '종아리 근육'],
    answers: ['Let’s try a heel raise together.', 'Keep <strong>your knees straight</strong> as you <strong>slowly lower your heels</strong>.', 'Can you feel your calf muscles working?']
  },
  {
    id: 'forward-lunge',
    name: 'Forward Lunge',
    korean: '앞으로 내딛는 런지',
    alt: '한 발을 앞으로 두고 선 자세에서 가슴을 세운 채 양쪽 무릎을 굽힙니다.',
    frames: ['Let’s try a ___ together.', 'Keep your chest ___ as you ___.', 'Can you feel the muscles ___ working?'],
    hints: ['앞으로 내딛는 런지', '가슴을 세운 채 / 양쪽 무릎 굽히기', '허벅지 앞쪽'],
    answers: ['Let’s try a forward lunge together.', 'Keep <strong>your chest up</strong> as you <strong>bend both knees</strong>.', 'Can you feel the muscles at the front of your thigh working?']
  },
  {
    id: 'push-up',
    name: 'Push-up',
    korean: '푸쉬업',
    alt: '손과 발끝을 바닥에 대고 몸을 일직선으로 유지하며 가슴을 바닥 쪽으로 내립니다.',
    frames: ['Let’s try a ___ together.', 'Keep your body ___ as you ___.', 'Can you feel your ___ working?'],
    hints: ['푸쉬업', '몸을 일직선으로 유지하기 / 가슴을 바닥 쪽으로 내리기', '가슴 근육'],
    answers: ['Let’s try a push-up together.', 'Keep <strong>your body in a straight line</strong> as you <strong>lower your chest towards the floor</strong>.', 'Can you feel your chest muscles working?']
  }
];

function exerciseMarkup(exercise, index) {
  return `<article class="exercise-lesson" id="exercise-${exercise.id}" aria-labelledby="title-${exercise.id}" ${index ? 'hidden' : ''}>
    <h3 id="title-${exercise.id}" tabindex="-1"><span lang="en">${exercise.name}</span> <span>${exercise.korean}</span></h3>
    <div class="exercise-layout">
      <figure class="exercise-figure">
        <img src="images/week-07/${exercise.image ?? exercise.id}.webp" alt="${exercise.alt}" width="800" height="420" loading="lazy">
      </figure>
      <div class="exercise-speaking">
        <ol class="exercise-cues">${patterns.map(({cue}, i) => `<li>
          <details class="exercise-cue">
            <summary><strong>${cue}</strong><span class="exercise-cue-hint">${exercise.hints[i]}</span></summary>
            <button type="button" class="exercise-fill">
              <span lang="en" class="exercise-frame">${exercise.frames[i]}</span>
              <span lang="en" class="exercise-answer" hidden>${exercise.answers[i]}</span>
              <span class="exercise-fill-action">답 채우기</span>
            </button>
          </details>
        </li>`).join('')}</ol>
        <button type="button" class="exercise-restore" hidden>말하기 힌트 다시 보기</button>
        <button type="button" class="exercise-retry">그림만 보고 다시 말하기</button>
      </div>
    </div>
  </article>`;
}

export function exerciseSpeakingPanel(selected) {
  return `<section id="exerciseView" class="exercise-view" role="tabpanel" aria-labelledby="exerciseTab" tabindex="0" ${selected ? '' : 'hidden'}>
    <h2>그림을 보고 환자에게 말해 보세요</h2>
    <p class="exercise-intro">운동을 소개하고, 자세를 안내하고, 어느 근육이 쓰이는지 물어보세요.</p>
    <details class="exercise-disclosure exercise-patterns">
      <summary>핵심 표현 3개</summary>
      <dl>${patterns.map(({cue, template, explanation, example}) => `<div>
        <dt><span lang="en">${template}</span></dt>
        <dd><strong>${cue}</strong> · ${explanation}</dd>
        <dd lang="en">${example}</dd>
      </div>`).join('')}</dl>
    </details>
    <fieldset class="exercise-picker">
      <legend>연습할 운동</legend>
      <div>${exercises.map(({id, name}, index) => `<label lang="en">
        <input type="radio" name="speaking-exercise" value="${id}" ${index ? '' : 'checked'}>
        <span>${name}</span>
      </label>`).join('')}</div>
    </fieldset>
    ${exercises.map(exerciseMarkup).join('')}
    <p class="exercise-source">자료 제공 · Sally</p>
  </section>`;
}

export function bindExerciseSpeaking(panel) {
  panel.addEventListener('change', ({target}) => {
    if (target.name !== 'speaking-exercise') return;
    for (const lesson of panel.querySelectorAll('.exercise-lesson')) {
      lesson.hidden = lesson.id !== `exercise-${target.value}`;
      if (lesson.hidden) resetLesson(lesson);
    }
  });
  panel.addEventListener('click', ({target}) => {
    const button = target.closest('.exercise-fill, .exercise-retry, .exercise-restore');
    if (!button) return;
    if (button.classList.contains('exercise-fill')) {
      setAnswerFilled(button, button.querySelector('.exercise-answer').hidden);
      return;
    }
    const lesson = button.closest('.exercise-lesson');
    resetLesson(lesson, button.classList.contains('exercise-retry'));
    const heading = lesson.querySelector('h3');
    heading.focus({preventScroll: true});
    heading.scrollIntoView({block: 'nearest'});
  });
}

function setAnswerFilled(button, filled) {
  button.querySelector('.exercise-frame').hidden = filled;
  button.querySelector('.exercise-answer').hidden = !filled;
  button.querySelector('.exercise-fill-action').textContent = filled ? '빈칸으로' : '답 채우기';
}

function resetLesson(lesson, pictureOnly = false) {
  for (const button of lesson.querySelectorAll('.exercise-fill')) setAnswerFilled(button, false);
  for (const disclosure of lesson.querySelectorAll('details[open]')) disclosure.open = false;
  lesson.querySelector('.exercise-cues').hidden = pictureOnly;
  lesson.querySelector('.exercise-restore').hidden = !pictureOnly;
  lesson.querySelector('.exercise-retry').hidden = pictureOnly;
}
