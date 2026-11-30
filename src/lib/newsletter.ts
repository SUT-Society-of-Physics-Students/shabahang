const scriptURL = 'https://script.google.com/macros/s/AKfycbyuduSE5nxCdtgC92QGPzukub_AtYeCcpRlkGrxILbTzxMPGXKnOuANwGV0l_mHlYUutA/exec';

document.querySelectorAll<HTMLFormElement>('[data-newsletter-form]').forEach((form) => {
  const status = form.parentElement?.querySelector<HTMLElement>('[data-newsletter-status]');
  const button = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const english = document.documentElement.lang === 'en';

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity() || !status || !button) return;

    status.textContent = english ? 'Submitting…' : 'در حال ثبت ایمیل…';
    status.dataset.state = 'pending';
    button.disabled = true;

    try {
      const response = await fetch(scriptURL, { method: 'POST', body: new FormData(form) });
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      const data: { result?: string } = await response.json();
      if (data.result !== 'success') throw new Error('Subscription was not accepted');

      status.textContent = english ? 'You’re subscribed! Thank you.' : 'ایمیل شما با موفقیت ثبت شد؛ ممنون از عضویتتان!';
      status.dataset.state = 'success';
      form.reset();
    } catch (error) {
      console.error('Newsletter signup failed:', error);
      status.textContent = english
        ? 'We couldn’t complete your signup. Please try again later.'
        : 'ثبت ایمیل انجام نشد. لطفاً کمی بعد دوباره تلاش کنید.';
      status.dataset.state = 'error';
    } finally {
      button.disabled = false;
    }
  });
});
