# Thiệp cưới online

Trang tĩnh (HTML/CSS/JS), không cần build. Mở `index.html` bằng trình duyệt hoặc chạy `npx serve .` để xem.

## Cấu trúc

```
index.html              Nội dung chữ (tên, ngày, địa điểm, gia đình, câu chuyện)
css/styles.css          Giao diện, màu sắc
js/script.js            Hiệu ứng, đếm ngược, album, nhạc, video
favicon.svg             Icon tab trình duyệt
assets/
  images/
    hero.jpg            Ảnh bìa đầu trang (ảnh ngang)
    countdown.jpg       Ảnh cạnh phần đếm ngược
    event.jpg           Ảnh cạnh phần lịch trình hôn lễ
    film-cover.jpg      Ảnh nền nút "Xem phim"
    gallery/01.jpg ... 09.jpg   9 ảnh trong album
  music/
    wedding-music.mp3   Nhạc nền
  video/                Đặt file video cưới (.mp4) ở đây
```

## Thay ảnh / nhạc

Chép ảnh mới đè lên file cùng tên trong `assets/images/` (giữ nguyên tên file) hoặc thay nhạc trong `assets/music/wedding-music.mp3`. Nên nén ảnh dưới ~800 KB để trang tải nhanh.

## Thay video

Ở đầu phần video trong `js/script.js`:

- Video trong máy: chép file vào `assets/video/`, ví dụ `wedding-film.mp4`, rồi đặt
  `const WEDDING_FILM_LOCAL = "assets/video/wedding-film.mp4";`
- Video YouTube: để `WEDDING_FILM_LOCAL = ""` và đổi `weddingFilmVideoId` thành ID video của bạn.

## Thay ngày đếm ngược

Trong `js/script.js`, sửa dòng `const weddingDate = new Date("2026-07-19T10:00:00+07:00")`.
