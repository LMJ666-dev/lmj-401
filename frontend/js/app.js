/* ============================================================
 * 项目：掌上英雄联盟（掌盟）商城页 - 四级项目二
 * 姓名：梁铭巨    学号：24002120401
 * 文件：frontend/js/app.js
 * 说明：页面以 HTML + CSS 还原为主，本文件负责页签切换、签到展开、
 *        皮肤画廊、商品详情弹窗、购物车、底部导航等交互。
 * ============================================================ */

const lmj_skins = [
  { name: '灵魂莲华 阿狸', tag: '限定皮肤', price: '¥99', img: 'images/shop-skin-1.jpg' },
  { name: '星之守护者 金克丝', tag: '传说皮肤', price: '¥79', img: 'images/shop-skin-2.jpg' },
  { name: '神龙尊者 李青', tag: '史诗皮肤', price: '¥89', img: 'images/shop-skin-3.jpg' },
  { name: '战斗学院 盖伦', tag: '史诗皮肤', price: '¥69', img: 'images/shop-skin-4.jpg' },
  { name: '甜心咖啡 布隆', tag: '传说皮肤', price: '¥59', img: 'images/shop-skin-5.jpg' },
  { name: '花仙使者 婕拉', tag: '史诗皮肤', price: '¥79', img: 'images/shop-skin-6.jpg' },
  { name: '未来战士 劫', tag: '传说皮肤', price: '¥89', img: 'images/shop-skin-7.jpg' }
];

const lmj_categories = {
  英雄: { color: '#3ecfc0', items: [
    { name: '影流之主 劫', desc: '刺客 · 6300 蓝色精粹', price: '6300' },
    { name: '九尾妖狐 阿狸', desc: '法师 · 6300 蓝色精粹', price: '6300' },
    { name: '盲僧 李青', desc: '战士 · 4800 蓝色精粹', price: '4800' }
  ] },
  皮肤: { color: '#8ed05a', items: [
    { name: '灵魂莲华 阿狸', desc: '限定皮肤 · 含专属回城', price: '¥99' },
    { name: '星之守护者 金克丝', desc: '传说皮肤 · 含专属音效', price: '¥79' },
    { name: '神龙尊者 李青', desc: '史诗皮肤 · 含炫彩', price: '¥89' }
  ] },
  云顶: { color: '#8a6df0', items: [
    { name: '小小英雄 · 星尘', desc: '云顶之弈 · 稀有', price: '¥39' },
    { name: '棋盘 · 霓虹夜', desc: '云顶之弈 · 史诗', price: '¥49' },
    { name: '表情 · 云顶之弈', desc: '云顶之弈 · 表情', price: '¥15' }
  ] },
  礼包: { color: '#f5a623', items: [
    { name: '新手启程礼包', desc: '含 3 个英雄 + 双倍经验卡', price: '¥18' },
    { name: '周常补给礼包', desc: '每周限购 1 次', price: '¥6' },
    { name: '限定皮肤礼包', desc: '随机 1 款限定皮肤', price: '¥199' }
  ] },
  其他: { color: '#2fbf9e', items: [
    { name: '改名卡', desc: '修改召唤师名称', price: '¥30' },
    { name: '段位保护卡', desc: '排位失败不掉段', price: '¥20' },
    { name: '双倍经验卡', desc: '有效期 7 天', price: '¥10' }
  ] },
  周边: { color: '#4a90e2', items: [
    { name: '阿狸手办', desc: '官方周边 · 22cm', price: '¥299' },
    { name: '徽章套装', desc: '官方周边 · 6 枚装', price: '¥59' },
    { name: '主题鼠标垫', desc: '官方周边 · 900×400', price: '¥39' }
  ] }
};

const lmj_state = {
  cart: 0,
  signedDays: 0,
  currentSkin: 0,
  modal: null
};

/* ---------------- 工具 ---------------- */
function lmj_$(lmjSelector) { return document.querySelector(lmjSelector); }
function lmj_$$(lmjSelector) { return Array.prototype.slice.call(document.querySelectorAll(lmjSelector)); }

function lmj_toast(lmjText) {
  const lmjBox = lmj_$('#toast');
  lmjBox.textContent = lmjText;
  lmjBox.classList.add('is-show');
  clearTimeout(lmjBox._timer);
  lmjBox._timer = setTimeout(function () {
    lmjBox.classList.remove('is-show');
  }, 1800);
}

function lmj_addCart(lmjCount) {
  lmj_state.cart += lmjCount || 1;
  const lmjBadge = lmj_$('#cart-badge');
  lmjBadge.hidden = false;
  lmjBadge.textContent = lmj_state.cart;
  lmjBadge.animate(
    [{ transform: 'scale(1)' }, { transform: 'scale(1.5)' }, { transform: 'scale(1)' }],
    { duration: 320, easing: 'ease-out' }
  );
}

/* ---------------- 页签 ---------------- */
function lmj_initTabs() {
  lmj_$$('.tabs__item').forEach(function (lmjBtn) {
    lmjBtn.addEventListener('click', function () {
      lmj_$$('.tabs__item').forEach(function (lmjOther) {
        lmjOther.classList.toggle('is-active', lmjOther === lmjBtn);
      });
      lmj_$$('.panel').forEach(function (lmjPanel) {
        lmjPanel.classList.toggle('is-active', lmjPanel.dataset.panel === lmjBtn.dataset.tab);
      });
      lmj_$$('.entries__item').forEach(function (lmjItem) {
        lmjItem.classList.remove('is-active');
      });
    });
  });
}

/* ---------------- 六宫格 -> 分类面板 ---------------- */
function lmj_renderCategory(lmjName) {
  const lmjData = lmj_categories[lmjName];
  lmj_$('#cat-title').textContent = lmjName + '商城';
  lmj_$('#cat-goods').innerHTML = lmjData.items.map(function (lmjItem) {
    return '' +
      '<li class="good">' +
        '<span class="good__pic" style="--g1:' + lmjData.color + '">' + lmjItem.name.slice(0, 1) + '</span>' +
        '<div class="good__info"><b>' + lmjItem.name + '</b><span>' + lmjItem.desc + '</span></div>' +
        '<span class="good__price">' + lmjItem.price + '</span>' +
        '<button class="good__add" type="button" data-name="' + lmjItem.name + '">加购</button>' +
      '</li>';
  }).join('');
}

function lmj_initEntries() {
  lmj_$$('.entries__item').forEach(function (lmjBtn) {
    lmjBtn.addEventListener('click', function () {
      lmj_$$('.entries__item').forEach(function (lmjOther) {
        lmjOther.classList.toggle('is-active', lmjOther === lmjBtn);
      });
      lmj_renderCategory(lmjBtn.dataset.entry);
      lmj_$$('.tabs__item').forEach(function (lmjTab) {
        lmjTab.classList.remove('is-active');
      });
      lmj_$$('.panel').forEach(function (lmjPanel) {
        lmjPanel.classList.toggle('is-active', lmjPanel.dataset.panel === '分类');
      });
    });
  });

  lmj_$('#cat-back').addEventListener('click', function () {
    lmj_$$('.entries__item').forEach(function (lmjItem) {
      lmjItem.classList.remove('is-active');
    });
    lmj_$$('.tabs__item').forEach(function (lmjTab) {
      lmjTab.classList.toggle('is-active', lmjTab.dataset.tab === '商城');
    });
    lmj_$$('.panel').forEach(function (lmjPanel) {
      lmjPanel.classList.toggle('is-active', lmjPanel.dataset.panel === '商城');
    });
  });

  lmj_$('#cat-goods').addEventListener('click', function (lmjEvent) {
    const lmjAdd = lmjEvent.target.closest('.good__add');
    if (!lmjAdd) return;
    lmj_addCart(1);
    lmj_toast('已加入购物车：' + lmjAdd.dataset.name);
  });
}

/* ---------------- 签到 ---------------- */
function lmj_renderSigninDays() {
  const lmjList = lmj_$('#signin-day-list');
  let lmjHtml = '';
  for (let lmjDay = 1; lmjDay <= 7; lmjDay++) {
    const lmjDone = lmjDay <= lmj_state.signedDays;
    const lmjToday = lmjDay === lmj_state.signedDays + 1;
    lmjHtml += '<li class="signin__day' + (lmjDone ? ' is-done' : '') + (lmjToday ? ' is-today' : '') + '">' +
      '<b>' + (lmjDone ? '✓' : 'D' + lmjDay) + '</b><span>' + (lmjDone ? '已签' : '待签') + '</span></li>';
  }
  lmjList.innerHTML = lmjHtml;
}

function lmj_initSignin() {
  const lmjCard = lmj_$('#signin');
  const lmjToggle = lmj_$('#signin-toggle');
  const lmjBtn = lmj_$('#signin-btn');

  lmj_renderSigninDays();

  lmjToggle.addEventListener('click', function () {
    const lmjOpen = lmjCard.classList.toggle('is-open');
    lmjToggle.setAttribute('aria-expanded', lmjOpen ? 'true' : 'false');
    lmjToggle.firstElementChild.textContent = lmjOpen ? '收起' : '展开';
  });

  lmjBtn.addEventListener('click', function () {
    if (lmj_state.signedDays >= 7) {
      lmj_toast('本月签到已满 7 天');
      return;
    }
    lmj_state.signedDays += 1;
    lmj_$('#signin-days').textContent = lmj_state.signedDays;
    lmjCard.classList.add('is-bump');
    setTimeout(function () { lmjCard.classList.remove('is-bump'); }, 220);
    lmj_renderSigninDays();
    if (lmj_state.signedDays >= 7) {
      lmjBtn.disabled = true;
      lmjBtn.textContent = '本月已签满';
      lmj_toast('恭喜！已领取永久皮肤奖励');
    } else {
      lmj_toast('签到成功，获得 1 次抽奖机会');
    }
  });
}

/* ---------------- 皮肤画廊 ---------------- */
function lmj_initSkins() {
  lmj_$$('.skins__item').forEach(function (lmjBtn) {
    lmjBtn.addEventListener('click', function () {
      const lmjIndex = Number(lmjBtn.dataset.skin);
      lmj_state.currentSkin = lmjIndex;
      lmj_$$('.skins__item').forEach(function (lmjOther) {
        lmjOther.classList.toggle('is-active', lmjOther === lmjBtn);
      });
      lmjBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      lmj_openModal(lmj_skins[lmjIndex]);
    });
  });

  lmj_$('#banner').addEventListener('click', function () {
    lmj_openModal(lmj_skins[0]);
  });
  lmj_$('#banner').addEventListener('keydown', function (lmjEvent) {
    if (lmjEvent.key === 'Enter' || lmjEvent.key === ' ') {
      lmjEvent.preventDefault();
      lmj_openModal(lmj_skins[0]);
    }
  });
}

/* ---------------- 详情弹窗 ---------------- */
function lmj_openModal(lmjSkin) {
  lmj_state.modal = lmjSkin;
  lmj_$('#modal-pic').style.backgroundImage = 'url("' + lmjSkin.img + '")';
  lmj_$('#modal-name').textContent = lmjSkin.name;
  lmj_$('#modal-desc').textContent = lmjSkin.tag + ' · 购买后立即到账当前绑定角色';
  lmj_$('#modal-price').textContent = lmjSkin.price;
  const lmjBuy = lmj_$('#modal-buy');
  lmjBuy.classList.remove('is-done');
  lmjBuy.disabled = false;
  lmjBuy.textContent = '加入购物车';
  lmj_$('#modal').hidden = false;
  document.body.style.overflow = 'hidden';
}

function lmj_closeModal() {
  lmj_$('#modal').hidden = true;
  document.body.style.overflow = '';
  lmj_state.modal = null;
}

function lmj_initModal() {
  lmj_$$('[data-close]').forEach(function (lmjEl) {
    lmjEl.addEventListener('click', lmj_closeModal);
  });

  lmj_$('#modal-buy').addEventListener('click', function () {
    if (!lmj_state.modal) return;
    lmj_addCart(1);
    lmj_toast('已加入购物车：' + lmj_state.modal.name);
    const lmjBuy = lmj_$('#modal-buy');
    lmjBuy.textContent = '已加入 ✓';
    lmjBuy.classList.add('is-done');
    lmjBuy.disabled = true;
  });

  document.addEventListener('keydown', function (lmjEvent) {
    if (lmjEvent.key === 'Escape' && !lmj_$('#modal').hidden) lmj_closeModal();
  });
}

/* ---------------- 底部导航 ---------------- */
function lmj_initTabbar() {
  lmj_$$('.tabbar__item').forEach(function (lmjBtn) {
    lmjBtn.addEventListener('click', function () {
      const lmjView = lmjBtn.dataset.tabView;
      lmj_$$('.tabbar__item').forEach(function (lmjOther) {
        lmjOther.classList.toggle('is-active', lmjOther === lmjBtn);
      });
      lmj_$$('.view').forEach(function (lmjPanel) {
        lmjPanel.classList.toggle('is-active', lmjPanel.dataset.view === lmjView);
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  lmj_$('#post-btn').addEventListener('click', function () {
    lmj_toast('发布功能暂未开放');
  });
}

/* ---------------- 搜索 ---------------- */
function lmj_initSearch() {
  const lmjBox = lmj_$('#search');
  const lmjInput = lmj_$('#search-input');

  lmj_$('#search-btn').addEventListener('click', function () {
    lmjBox.hidden = !lmjBox.hidden;
    if (!lmjBox.hidden) lmjInput.focus();
  });

  lmj_$('#search-cancel').addEventListener('click', function () {
    lmjBox.hidden = true;
    lmjInput.value = '';
  });

  lmjInput.addEventListener('keydown', function (lmjEvent) {
    if (lmjEvent.key !== 'Enter') return;
    const lmjKey = lmjInput.value.trim();
    if (!lmjKey) return;
    const lmjHit = lmj_skins.filter(function (lmjSkin) {
      return lmjSkin.name.indexOf(lmjKey) > -1;
    })[0];
    if (lmjHit) {
      lmjBox.hidden = true;
      lmj_openModal(lmjHit);
    } else {
      lmj_toast('没有找到「' + lmjKey + '」相关商品');
    }
  });
}

/* ---------------- 其他按钮 ---------------- */
function lmj_initMisc() {
  lmj_$('#copy-btn').addEventListener('click', function () {
    const lmjText = 'HANBOGEBOKI#74716';
    if (navigator.clipboard) {
      navigator.clipboard.writeText(lmjText).then(function () {
        lmj_toast('昵称已复制');
      }).catch(function () {
        lmj_toast('昵称：' + lmjText);
      });
    } else {
      lmj_toast('昵称：' + lmjText);
    }
  });

  lmj_$$('.account__tools button[data-tip]').forEach(function (lmjBtn) {
    lmjBtn.addEventListener('click', function () {
      lmj_toast('「' + lmjBtn.dataset.tip + '」暂未开放');
    });
  });

  lmj_$('#cart-btn').addEventListener('click', function () {
    lmj_toast(lmj_state.cart > 0 ? '购物车共 ' + lmj_state.cart + ' 件商品' : '购物车还是空的');
  });

  lmj_$$('.act__btn').forEach(function (lmjBtn) {
    lmjBtn.addEventListener('click', function () {
      lmj_toast('已报名：' + lmjBtn.dataset.act);
      lmjBtn.textContent = '已参与';
      lmjBtn.disabled = true;
    });
  });

  lmj_$('#pass-btn').addEventListener('click', function () {
    lmj_$('#pass-btn').disabled = true;
    lmj_$('#pass-btn').textContent = '今日奖励已领取';
    lmj_addCart(0);
    lmj_toast('领取成功：蓝色精粹 ×500');
  });
}

document.addEventListener('DOMContentLoaded', function () {
  lmj_initTabs();
  lmj_initEntries();
  lmj_initSignin();
  lmj_initSkins();
  lmj_initModal();
  lmj_initTabbar();
  lmj_initSearch();
  lmj_initMisc();
});
