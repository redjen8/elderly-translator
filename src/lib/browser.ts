export const KAKAO = /KAKAOTALK/i.test(navigator.userAgent);
/** 앱 안 브라우저. blob 내려받기를 지원하지 않아 눌러도 반응이 없다 */
export const INAPP = KAKAO || /NAVER|Instagram|FBAN|FBAV|Line\//i.test(navigator.userAgent);

export function download(file: File) {
  const a = document.createElement('a'), url = URL.createObjectURL(file);
  a.href = url; a.download = file.name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
