const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
if (menuButton && nav) {
  menuButton.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  }));
}



// Custom translucent dropdowns for all five request choices.
(() => {
  const ids = ['request-service', 'request-goal', 'request-start', 'request-deadline', 'request-budget'];

  ids.forEach(id => {
    const select = document.getElementById(id);
    if (!select || select.dataset.customized === 'true') return;
    select.dataset.customized = 'true';

    const host = select.parentElement;
    const colorClass = [...host.classList].find(name => name.startsWith('choice-')) || 'choice-green';
    host.classList.add('custom-choice-host');
    select.classList.add('custom-choice-native');

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = `custom-choice-trigger ${colorClass}`;
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const value = document.createElement('span');
    value.className = 'custom-choice-value';
    value.textContent = select.options[select.selectedIndex]?.textContent || select.value;

    const arrow = document.createElement('span');
    arrow.className = 'custom-choice-arrow';
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '⌄';
    trigger.append(value, arrow);

    const menu = document.createElement('div');
    menu.className = `custom-choice-menu ${colorClass}`;
    menu.setAttribute('role', 'listbox');
    menu.setAttribute('aria-label', id.replace('request-', ''));
    menu.hidden = true;

    [...select.options].forEach((option, index) => {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'custom-choice-option';
      item.setAttribute('role', 'option');
      item.setAttribute('aria-selected', String(option.selected));
      item.textContent = option.textContent;

      item.addEventListener('click', () => {
        select.selectedIndex = index;
        value.textContent = option.textContent;
        [...menu.children].forEach((child, childIndex) => {
          child.setAttribute('aria-selected', String(childIndex === index));
        });
        select.dispatchEvent(new Event('input', { bubbles: true }));
        select.dispatchEvent(new Event('change', { bubbles: true }));
        menu.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
      });
      menu.appendChild(item);
    });

    trigger.addEventListener('click', () => {
      const opening = menu.hidden;
      document.querySelectorAll('.custom-choice-menu').forEach(other => { other.hidden = true; });
      document.querySelectorAll('.custom-choice-trigger').forEach(other => other.setAttribute('aria-expanded', 'false'));
      menu.hidden = !opening;
      trigger.setAttribute('aria-expanded', String(opening));
    });

    document.addEventListener('click', event => {
      if (!host.contains(event.target)) {
        menu.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') {
        menu.hidden = true;
        trigger.setAttribute('aria-expanded', 'false');
      }
    });

    host.append(trigger, menu);
  });
})();

// Request builder: update the message and open the selected messenger.
(() => {
  const ids = ['request-service', 'request-goal', 'request-start', 'request-deadline', 'request-budget'];
  const get = id => document.getElementById(id);
  const preview = get('request-preview');
  const extra = get('request-extra');
  const status = get('request-status');
  if (!preview || !extra || !status) return;
  const buildMessage = () => {
    const values = ids.map(id => get(id)?.value || '');
    const lines = [
      'Привет, Денис!',
      `Услуга: ${values[0]}`,
      `Задача: ${values[1]}`,
      `Начало: ${values[2]}`,
      `Срок: ${values[3]}`,
      `Бюджет: ${values[4]}`
    ];
    const detail = extra.value.trim();
    if (detail) lines.push(`Дополнительно: ${detail}`);
    return lines.join('\n');
  };
  const update = () => { preview.textContent = buildMessage(); };
  [...ids, 'request-extra'].forEach(id => get(id)?.addEventListener('input', update));
  const openMessenger = async messenger => {
    const message = buildMessage();
    const url = messenger === 'Telegram'
      ? `https://t.me/myprofil_botbot?text=${encodeURIComponent(message)}`
      : "https://max.ru/u/f9LHodD0cOLZV7oyKuU7qcsRhkHBgCQUXW38ubNgBUfaaHOgDLTGY7-f8NE";
    let copying;
    try {
      copying = navigator.clipboard?.writeText(message);
    } catch (error) {
      copying = null;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
    try {
      if (!copying) throw new Error('Clipboard unavailable');
      await copying;
      status.textContent = messenger === 'Telegram'
        ? 'Заявка скопирована. Проверьте чат с ботом Telegram и отправьте сообщение. Если поле пустое, вставьте текст.'
        : 'Заявка скопирована. В чате Дениса в MAX вставьте текст и отправьте сообщение.';
    } catch (error) {
      status.textContent = messenger === 'Telegram'
        ? 'Скопируйте текст заявки из блока выше и отправьте его боту в Telegram.'
        : 'Откройте чат Дениса в MAX и отправьте текст заявки из блока выше.';
    }
  };
  get('request-send')?.addEventListener('click', () => openMessenger('Telegram'));
  get('request-send-max')?.addEventListener('click', () => openMessenger('MAX'));
  update();
})();

