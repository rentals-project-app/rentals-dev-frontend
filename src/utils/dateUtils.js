const khmerDigits = ['០','១','២','៣','៤','៥','៦','៧','៨','៩'];

export const toKhmerNum = (num) => String(num).replace(/\d/g, d => khmerDigits[d]);

export const formatDateDDMMYY = (dateStr, lang) => {
  const d = new Date(dateStr);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  if (lang === 'kh') {
    return `${toKhmerNum(dd)}/${toKhmerNum(mm)}/${toKhmerNum(yy)}`;
  }
  return `${dd}/${mm}/${yy}`;
};

export const formatDateDDMMYYYY = (dateStr, lang) => {
  const d = new Date(dateStr);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = String(d.getFullYear());
  if (lang === 'kh') {
    return `${toKhmerNum(dd)}/${toKhmerNum(mm)}/${toKhmerNum(yyyy)}`;
  }
  return `${dd}/${mm}/${yyyy}`;
};

const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const monthNamesKh = ['មករា','កុម្ភៈ','មិនា','មេសា','ឧសភា','មិថុនា','កក្កដា','សីហា','កញ្ញា','តុលា','វិច្ឆិកា','ធ្នូ'];

export const formatDateShort = (dateStr, lang) => {
  const d = new Date(dateStr);
  const day = d.getDate();
  const monthIdx = d.getMonth();
  if (lang === 'kh') {
    return `${toKhmerNum(day)} ${monthNamesKh[monthIdx]}`;
  }
  return `${monthNames[monthIdx]} ${day}`;
};

export const formatDateShortYear = (dateStr, lang) => {
  const d = new Date(dateStr);
  const day = d.getDate();
  const monthIdx = d.getMonth();
  const year = d.getFullYear();
  if (lang === 'kh') {
    return `${toKhmerNum(day)} ${monthNamesKh[monthIdx]} ${toKhmerNum(year)}`;
  }
  return `${monthNames[monthIdx]} ${day}, ${year}`;
};

export const formatDateTime = (dateStr, lang) => {
  const d = new Date(dateStr);
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  const hh = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  if (lang === 'kh') {
    return `${toKhmerNum(dd)}/${toKhmerNum(mm)}/${toKhmerNum(yy)} ${toKhmerNum(hh)}:${toKhmerNum(min)}`;
  }
  return `${dd}/${mm}/${yy} ${hh}:${min}`;
};
