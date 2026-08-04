const APPS_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbynwNyn_tzdqJ-RWafvT_1yp0Hyx_QhQgRhmWgENNwf8Sm-QkYOLyWh0LSgZQpYzommaQ/exec';
const quoteForm = document.querySelector('#quote-form');
const successMessage = document.querySelector('#form-success');
const errorMessage = document.querySelector('#form-error');
const faqItems = document.querySelectorAll('.faq-item');

quoteForm?.addEventListener('submit', async (event) => {
  event.preventDefault();

  successMessage.hidden = true;
  errorMessage.hidden = true;

  if (!quoteForm.checkValidity()) {
    quoteForm.reportValidity();
    return;
  }

  const formData = new FormData(quoteForm);

  try {
    const response = await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(data.message || '전송에 실패했습니다.');
    }

    successMessage.hidden = false;
    successMessage.textContent = '견적 요청이 접수되었습니다. 빠른 상담을 위해 곧 연락드리겠습니다.';
    quoteForm.reset();
    quoteForm.querySelector('input, select, textarea')?.focus();
  } catch (error) {
    errorMessage.hidden = false;
    errorMessage.textContent = error.message || '전송 중 오류가 발생했습니다. 다시 시도해 주세요.';
  }
});

faqItems.forEach((item) => {
  item.addEventListener('click', () => {
    const isActive = item.classList.contains('active');
    faqItems.forEach((node) => node.classList.remove('active'));
    if (!isActive) {
      item.classList.add('active');
    }
  });
});
