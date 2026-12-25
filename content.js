// ✏️ 網站上的文字都在這裡，改引號裡面的字就好（引號和逗號要留著）
const CONTENT = {
  name: "温室",
  subtitle: "half asleep",                       // 標題下面的英文手寫字，不要的話改成 ""
  enterHint: "走進光裡",
  meadowHint: "把右邊的東西，拖回它空掉的輪廓裡",

  about: {
    title: "關於我",
    text: ["這裡之後放自我介紹。", "想寫幾段都可以，一段就是一對引號。", "字太多的時候，橢圓裡面會自己捲動。"],
  },

  music: {
    title: "歌單",
    // 八捲卡帶。link 貼歌曲網址，卡帶正面就會出現「去聽這首」。
    // 有自己的音檔，就建一個 music 資料夾放進去，再把 file 寫成 "music/檔名.mp3"。
    // file 空著的時候，卡帶機會放一段自動產生的小旋律。
    songs: [
      { name: "第一首歌", by: "歌手", link: "", file: "" },
      { name: "第二首歌", by: "歌手", link: "", file: "" },
      { name: "第三首歌", by: "歌手", link: "", file: "" },
      { name: "第四首歌", by: "歌手", link: "", file: "" },
      { name: "第五首歌", by: "歌手", link: "", file: "" },
      { name: "第六首歌", by: "歌手", link: "", file: "" },
      { name: "第七首歌", by: "歌手", link: "", file: "" },
      { name: "第八首歌", by: "歌手", link: "", file: "" },
    ],
  },

  likes: {
    title: "喜歡的事",
    text: ["這裡之後放喜歡的事。", "點窗戶丟番茄，玻璃後面藏了九件。小心公主。"],
    // 玻璃後面的字，剛好九片
    panes: ["喜歡一", "喜歡二", "喜歡三", "喜歡四", "喜歡五", "喜歡六", "喜歡七", "喜歡八", "喜歡九"],
    catHit: "公主把番茄拍回來了",
    done: "九件都找到了",
  },

  cat: {
    title: "家裡的貓",
    text: ["這是公主。", "這裡之後寫她幾歲、最喜歡睡在哪裡，也可以介紹其他貓。"],
    // 換照片：把照片放進 images 資料夾，再把檔名寫進 photo
    photos: [
      { photo: "images/princess1.jpg", caption: "公主，偷看" },
      { photo: "images/princess2.jpg", caption: "公主，瞇眼" },
      { photo: "images/princess3.jpg", caption: "公主，不高興" },
    ],
    plates: [["請摸我", "再摸一下"]],
  },

  dislikes: {
    title: "討厭的事",
    text: ["這裡之後放討厭的事。", "點一下旁邊的紙條，就能讓它沉下去。"],
    papers: ["討厭一", "討厭二", "討厭三", "討厭四", "討厭五"],
    plates: [["不要看我", "好吧給你看"]],
  },
};
