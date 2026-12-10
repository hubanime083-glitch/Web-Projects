const difficultybt = document.querySelectorAll("[data-difficulty]");
const passagedisplay = document.getElementById("passage-display");
const typingContainer = document.getElementById("typing-wrapper");
const timeid = document.getElementById("live-time");
const livewpm = document.getElementById("live-wpm");
const liveacCuracy = document.getElementById("live-accuracy");
let livetime,
  livetimer,
  wpmcounter,
  currentword = "",
  currentletter,
  alldivs,
  currentlettercount = 0,
  currentwordcount = 0,
  totaldivs,
  totalspan,
  currenttypedletter,
  currenttypedword = "",
  divv,
  totalletterincurrentword,
  totalcorrect,
  totalincorrect,
  extraletters,
  wpm = 0,
  accuracy = 100,
  istesting = false,
  bestwpm = 0;
const xhr = new XMLHttpRequest();
xhr.open("GET", "./data.json");
let data;
xhr.onreadystatechange = function () {
  if (xhr.readyState === 4 && xhr.status === 200) {
    data = JSON.parse(this.responseText);
    setupGame();
  }
};
xhr.send();
function setupGame() {
  setupdifficultybuttons();
  loadpassage();
  UIchange();
}
function loadpassage() {
  passagedisplay.innerHTML = "";
  const diffmode = document.querySelector("[data-difficulty].active");
  const selecteddiff = diffmode.dataset.difficulty;
  const random = Math.floor(Math.random() * 2) + 1;
  const lookupkey = selecteddiff + random;
  const passage = data[lookupkey];
  //console.log(typeof passage);
  const words = passage.split(" ");

  words.forEach((word, outerindex) => {
    const wordElement = document.createElement("div");
    const letters = word.split("");
    letters.forEach((letter, innerindex) => {
      const char = document.createElement("span");
      char.classList.add("untyped");
      char.innerText = letter;
      char.id = `w-${outerindex}-l-${innerindex}`;
      wordElement.appendChild(char);
      //console.log(char.id);
    });
    wordElement.classList.add("word");
    wordElement.id = `word-${outerindex}`;
    passagedisplay.appendChild(wordElement);
    //console.log(wordElement.id);
  });
  wordloading();
}
function wordloading() {
  alldivs = document.querySelectorAll(".word");
  totaldivs = alldivs.length;
  currentwordcount = 0;
  currentlettercount = 0;
  divv = alldivs[currentwordcount];
  divv.children[currentlettercount].classList.add("cursor");
  totalletterincurrentword = divv.children.length;
  totalcorrect = 0;
  totalincorrect = 0;
  extraletters = 0;
}
function setupdifficultybuttons() {
  difficultybt.forEach((button) => {
    button.addEventListener("click", () => {
      difficultybt.forEach((btn) => {
        btn.classList.remove("active");
      });
      button.classList.add("active");
      reset();
    });
  });
}
function UIchange() {
  keylogging();
  typingContainer.addEventListener(
    "click",
    () => {
      if(!istesting){
      document.getElementById("start-overlay").classList.add("hidden");
      document.getElementById("passage-display").classList.remove("is-blurred");
      document.getElementById("test-footer").classList.remove("hidden");
      istesting = true;
      livecounter();}

    },
    
  );
  document.getElementById("play-again-btn").addEventListener(
    "click",
    () => {
      document.getElementById("results-view").classList.add("hidden");
      document.getElementById("test-view").classList.remove("hidden");
      reset();
    },
    
  );
  document.getElementById("restart-btn").addEventListener(
    "click",
    () => {
      reset();
    },
    
  );
}
function livecounter() {
  const date1 = new Date();
  wpm = 0;
  accuracy = "100%";
  let currentright = 0,
    timediff = 0,
    lwpm,
    laccuracy;
  livetimer = setInterval(() => {
    const date2 = new Date();
    timediff = (date2 - date1) / 1000;
    livetime = 60 - Math.floor(timediff) + "s";
    timeid.innerText = livetime;
    //console.log(totalcorrect);
    if (livetime === "0s") {
      testend();
      clearInterval(livetimer);
      clearInterval(wpmcounter);
    }
  }, 1000);
  wpmcounter = setInterval(() => {
    lwpm = Math.floor(Math.max(0, totalcorrect - currentright) / 5 / (1 / 6));
    currentright = totalcorrect;
    livewpm.innerText = lwpm;
    laccuracy =
      Math.floor(totalcorrect / (totalcorrect + totalincorrect)) * 100 + "%";
    liveacCuracy.innerText = laccuracy;
  }, 10000);
}
function keylogging() {
  window.addEventListener("keydown", (e) => {
    if (!istesting) return;
    e.preventDefault();
    if(e.key===" "||e.key==="Backspace"||/^[a-zA-Z0-9]$/.test(e.key)||e.key.length===1){lettercheck(e);}
  });
}
function wordcheck() {
  const extras = divv.querySelectorAll(".extra").length;
  const mistakes = divv.querySelectorAll(".incorrect").length;
  const typecount = divv.querySelectorAll(".typed").length;
  const targetlength = divv.querySelectorAll("span:not(.extra)").length;
  //console.log(targetlength);
  if (extras != 0 || mistakes != 0 || typecount != targetlength) {
    divv.classList.add("wr-word");
    divv.classList.remove("right-word");
  } else {
    divv.classList.remove("wr-word");
    divv.classList.add("right-word");
  }
  if (typecount != targetlength) {
    divv.classList.add("incomplete");
    divv.classList.remove("complete");
  } else {
    divv.classList.add("complete");
    divv.classList.remove("incomplete");
  }
}
function lettercheck(event) {
  if (event.key === " ") {
    event.preventDefault();
    if (currentlettercount > 0) {
      wordcheck();
      if (currentlettercount === totalletterincurrentword) {
        divv.children[divv.children.length - 1].classList.remove("wordend");
      } else {
        divv.children[currentlettercount].classList.remove("cursor");
      }
      currentwordcount++;
      divv = alldivs[currentwordcount];
      currentlettercount = 0;
      currentword = "";
      currenttypedword = "";
      extraletters = 0;
      divv.children[currentlettercount].classList.add("cursor");
      totalletterincurrentword = divv.children.length;
      //console.log(totalletterincurrentword);
    }
  } else {
    if (event.key === "Backspace") {
      event.preventDefault();
      backspace();
      if (currentlettercount === totalletterincurrentword) {
        divv.children[divv.children.length - 1].classList.add("wordend");
      }
    } else {
      charcheck(event);
      if (currentlettercount === totalletterincurrentword) {
        divv.children[divv.children.length - 1].classList.add("wordend");
      } else divv.children[currentlettercount].classList.add("cursor");
    }
  }
}
function charcheck(ev) {
  if (currentlettercount < totalletterincurrentword) {
    divv.children[currentlettercount].classList.add("typed");
    if (
      ev.key.toLowerCase() ===
      divv.children[currentlettercount].innerText.toLowerCase()
    ) {
      divv.children[currentlettercount].classList.replace("untyped", "correct");
      totalcorrect++;
    } else {
      divv.children[currentlettercount].classList.replace(
        "untyped",
        "incorrect",
      );
      totalincorrect++;
    }
    divv.children[currentlettercount].classList.remove("cursor");
    currentlettercount++;
  } else {
    divv.children[currentlettercount + extraletters - 1].classList.remove(
      "wordend",
    );
    const spancreator = document.createElement("span");
    spancreator.innerText = ev.key;
    spancreator.classList.add("extra");
    divv.appendChild(spancreator);
    totalincorrect++;
    extraletters++;
  }
}
function backspace() {
  if (
    totalincorrect != 0 ||
    passagedisplay.querySelectorAll(".incomplete").length != 0
  ) {
    if (extraletters > 0) {
      divv.children[currentlettercount + extraletters - 1].remove();
      extraletters--;
      totalincorrect--;
      //currenttypedword = currenttypedword.slice(0, -1);
    } else if (currentlettercount > 0) {
      const prevchar = divv.children[currentlettercount - 1];
      if (prevchar.classList.contains("incorrect")) {
        totalincorrect--;
      } else totalcorrect--;
      divv.children[currentlettercount - 1].classList.remove(
        "incorrect",
        "correct",
        "typed",
      );
      divv.children[currentlettercount - 1].classList.add("untyped");

      if (currentlettercount === totalletterincurrentword) {
        divv.children[currentlettercount - 1].classList.remove("wordend");
        divv.children[currentlettercount - 1].classList.add("cursor");
      } else {
        divv.children[currentlettercount].classList.remove("cursor");
        divv.children[currentlettercount - 1].classList.add("cursor");
      }
      currentlettercount--;
      //currenttypedword = currenttypedword.slice(0, -1);
    } else {
      divv.children[currentlettercount].classList.remove("cursor");
      currentwordcount--;
      divv = alldivs[currentwordcount];
      divv.classList.remove("wr-word");
      extraletters = divv.getElementsByClassName("extra").length;
      totalletterincurrentword = divv.innerText.length - extraletters;
      currentlettercount = divv.getElementsByClassName("typed").length;
      if (
        extraletters === 0 &&
        currentlettercount != totalletterincurrentword
      ) {
        divv.children[currentlettercount].classList.add("cursor");
      }
      /*if (totalletterincurrentword === currentlettercount) {
        //currenttypedword = divv.innerText;
      } else {
        //currenttypedword = Array.from(divv.querySelectorAll(".typed"))
          .map((span) => span.innerText)
          .join("");
      }*/
      divv.classList.remove("incomplete", "complete", "wr-word", "right-word");
    }
  }
}
function testend() {
  istesting = false;
  wpm = Math.floor(totalcorrect / 5);
  accuracy = (totalcorrect / (totalcorrect + totalincorrect)) * 100;
  document.getElementById("final-accuracy").innerText =
    Math.floor(accuracy) + "%";
  document.getElementById("final-wpm").innerText = wpm;
  document.getElementById("final-correct-chars").innerText = totalcorrect;
  document.getElementById("final-incorrect-chars").innerText = totalincorrect;
  if (wpm > bestwpm && bestwpm != 0) {
    bestwpm = wpm;
    document.getElementById("personal-best-wpm").innerText = bestwpm;
    document.getElementById("results-title").innerText =
      "You have beaten your best score";
    document.getElementById("results-icon").src = "../image/icon-new-pb.svg";
  } else {
    document.getElementById("results-title").innerText =
      "Baseline Established!";
    document.getElementById("results-icon").src = "../image/icon-completed.svg";
  }
  if (bestwpm === 0) {
    bestwpm = wpm;
    document.getElementById("results-title").innerText =
      "Baseline Established!";
    document.getElementById("results-icon").src = "../image/icon-completed.svg";
    document.getElementById("personal-best-wpm").innerText = bestwpm;
  }
  document.getElementById("test-view").classList.add("hidden");
  document.getElementById("results-view").classList.remove("hidden");
}
function reset() {
  istesting = false;
  clearInterval(livetimer);
  clearInterval(wpmcounter);
  timeid.innerText = "60s";
  liveacCuracy.innerText = "100%";
  livewpm.innerText = 0;
  document.getElementById("passage-display").classList.add("is-blurred");
  document.getElementById("start-overlay").classList.remove("hidden");
  document.getElementById("test-footer").classList.add("hidden");
  loadpassage();
}
