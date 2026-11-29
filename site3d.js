/* SITE 06 · 夜班工地：固定机位微视差 + 可交互物 + 简易解谜 */
(function () {
    'use strict';
    var THREE = window.THREE;
    if (!THREE) return;

    var host = document.getElementById('site3d');
    if (!host) return;

    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x0a0c12, 1);
    if (THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;
    host.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0c12);
    scene.fog = new THREE.Fog(0x0a0c12, 11, 34);

    var camera = new THREE.PerspectiveCamera(58, window.innerWidth / window.innerHeight, 0.1, 120);
    var basePos = new THREE.Vector3(0, 3.0, 8.3);
    var lookAt = new THREE.Vector3(0.2, 1.5, -2.4);
    camera.position.copy(basePos);
    camera.lookAt(lookAt);

    function mat(color, rough, metal) {
        return new THREE.MeshStandardMaterial({
            color: color,
            roughness: rough == null ? 0.92 : rough,
            metalness: metal || 0
        });
    }

    function box(w, h, d, material, x, y, z, parent) {
        var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
        m.position.set(x, y, z);
        (parent || scene).add(m);
        return m;
    }

    function canvasTex(w, h, draw) {
        var cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        draw(cv.getContext('2d'), w, h);
        var tex = new THREE.CanvasTexture(cv);
        if (THREE.sRGBEncoding) tex.encoding = THREE.sRGBEncoding;
        return tex;
    }

    /* ---------------- 地面 ---------------- */
    var groundTex = canvasTex(512, 512, function (c, w, h) {
        c.fillStyle = '#2b2823';
        c.fillRect(0, 0, w, h);
        for (var i = 0; i < 2400; i++) {
            var g = 30 + Math.random() * 26;
            c.fillStyle = 'rgba(' + g + ',' + (g - 2) + ',' + (g - 6) + ',' + (0.25 + Math.random() * 0.4) + ')';
            c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3);
        }
        c.strokeStyle = 'rgba(20,18,16,.5)';
        c.lineWidth = 7;
        c.beginPath();
        c.moveTo(80, 512);
        c.quadraticCurveTo(180, 300, 260, 0);
        c.stroke();
        c.beginPath();
        c.moveTo(150, 512);
        c.quadraticCurveTo(250, 300, 330, 0);
        c.stroke();
        for (var p = 0; p < 5; p++) {
            c.fillStyle = 'rgba(30,42,52,.35)';
            c.beginPath();
            c.ellipse(60 + Math.random() * 400, 60 + Math.random() * 400, 18 + Math.random() * 34, 10 + Math.random() * 20, Math.random() * 3, 0, Math.PI * 2);
            c.fill();
        }
    });
    groundTex.wrapS = groundTex.wrapT = THREE.RepeatWrapping;
    groundTex.repeat.set(4, 4);
    var ground = new THREE.Mesh(new THREE.PlaneGeometry(34, 30), new THREE.MeshStandardMaterial({
        map: groundTex, color: 0xffffff, roughness: 1
    }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.z = -3;
    scene.add(ground);

    /* ---------------- 围栏 ---------------- */
    var fenceWireTex = canvasTex(256, 256, function (c, w, h) {
        c.clearRect(0, 0, w, h);
        c.strokeStyle = 'rgba(150,158,168,.5)';
        c.lineWidth = 1.4;
        for (var i = -h; i < w; i += 12) {
            c.beginPath(); c.moveTo(i, 0); c.lineTo(i + h, h); c.stroke();
            c.beginPath(); c.moveTo(i, h); c.lineTo(i + h, 0); c.stroke();
        }
    });
    fenceWireTex.wrapS = fenceWireTex.wrapT = THREE.RepeatWrapping;
    fenceWireTex.repeat.set(8, 1);
    var fenceMat = new THREE.MeshBasicMaterial({ map: fenceWireTex, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false });
    var fence = new THREE.Mesh(new THREE.PlaneGeometry(19, 1.9), fenceMat);
    fence.position.set(0, 0.98, -9.7);
    scene.add(fence);
    var postMat = mat(0x5c6168, 0.7, 0.5);
    for (var fx = -9; fx <= 9; fx += 1.8) {
        box(0.09, 1.95, 0.09, postMat, fx, 0.98, -9.7);
    }
    box(19, 0.06, 0.06, postMat, 0, 1.92, -9.7);

    /* ---------------- 半成楼体 + 脚手架 ---------------- */
    var concreteTex = canvasTex(256, 256, function (c, w, h) {
        c.fillStyle = '#8a847a';
        c.fillRect(0, 0, w, h);
        for (var i = 0; i < 1600; i++) {
            var v = 96 + Math.random() * 46;
            c.fillStyle = 'rgba(' + v + ',' + (v - 3) + ',' + (v - 8) + ',' + (0.12 + Math.random() * 0.25) + ')';
            c.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3);
        }
        c.strokeStyle = 'rgba(78,74,66,.35)';
        c.lineWidth = 1;
        for (var y = 24; y < h; y += 48) {
            c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
        }
        c.fillStyle = 'rgba(58,55,48,.4)';
        for (var gx = 22; gx < w; gx += 42) {
            for (var gy = 22; gy < h; gy += 42) {
                c.beginPath(); c.arc(gx, gy, 2.2, 0, Math.PI * 2); c.fill();
            }
        }
        c.fillStyle = 'rgba(48,44,38,.18)';
        c.beginPath(); c.ellipse(80, 150, 60, 90, 0.4, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(200, 70, 26, 46, -0.3, 0, Math.PI * 2); c.fill();
    });
    concreteTex.wrapS = concreteTex.wrapT = THREE.RepeatWrapping;
    concreteTex.repeat.set(1.6, 1.6);
    var concrete = new THREE.MeshStandardMaterial({ map: concreteTex, color: 0xb4aea2, roughness: 0.96 });
    var concreteDark = new THREE.MeshStandardMaterial({ map: concreteTex, color: 0x8e887d, roughness: 0.96 });
    /* 三层框架 + 楼板 + 带窗洞的正立面，避免只剩空架子 */
    var colXs = [-6.6, -3.3, 0, 3.3, 6.6];
    colXs.forEach(function (x) {
        [-3.9, -8.2].forEach(function (z) {
            box(0.62, 6.6, 0.62, concrete, x, 3.3, z);
        });
        box(0.13, 0.62, 0.13, mat(0x7a5f3a, 0.8), x + 0.2, 6.72, -3.8);
    });
    [2.2, 4.4, 6.6].forEach(function (y) {
        box(13.9, 0.24, 4.7, concreteDark, 0, y, -6.05);
    });
    box(13.9, 6.6, 0.22, concrete, 0, 3.3, -8.35);
    box(0.22, 6.6, 4.5, concrete, -6.85, 3.3, -6.1);
    box(0.22, 6.6, 4.5, concrete, 6.85, 3.3, -6.1);

    var glassMat = new THREE.MeshStandardMaterial({ color: 0x0e1418, roughness: 0.35, metalness: 0.5 });
    for (var fl = 0; fl < 2; fl++) {
        var yb = fl * 2.2;
        for (var bay = 0; bay < 4; bay++) {
            var cx = (colXs[bay] + colXs[bay + 1]) / 2;
            box(2.86, 0.55, 0.18, concrete, cx, yb + 0.28, -3.9);
            box(2.86, 0.45, 0.18, concrete, cx, yb + 1.78, -3.9);
            box(2.46, 0.95, 0.04, glassMat, cx, yb + 1.04, -3.88);
            box(0.05, 0.95, 0.08, mat(0x3a3f44, 0.8, 0.3), cx, yb + 1.04, -3.86);
        }
    }
    box(13.9, 0.55, 0.32, concrete, 0, 6.5, -3.9);

    var netTex = canvasTex(256, 256, function (c, w, h) {
        c.clearRect(0, 0, w, h);
        c.strokeStyle = 'rgba(56,110,72,.65)';
        c.lineWidth = 2;
        for (var x = 0; x <= w; x += 16) {
            c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke();
        }
        for (var y = 0; y <= h; y += 16) {
            c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke();
        }
    });
    netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping;
    netTex.repeat.set(2, 1);
    var safetyNet = new THREE.Mesh(new THREE.PlaneGeometry(13.4, 2.15), new THREE.MeshBasicMaterial({
        map: netTex, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false
    }));
    safetyNet.position.set(0, 5.45, -3.55);
    scene.add(safetyNet);

    var liftMat = mat(0x6b727a, 0.75, 0.3);
    box(0.5, 7.6, 0.5, liftMat, 7.35, 3.8, -4.5);
    box(1.3, 1.5, 0.85, liftMat, 7.0, 4.4, -4.5);
    box(0.07, 7.6, 0.07, liftMat, 7.35, 3.8, -4.1);

    var blockMat = mat(0x9a948a, 0.98);
    [[-5.5, -3.1], [-4.65, -3.1]].forEach(function (p) {
        for (var b = 0; b < 2; b++) {
            box(0.72, 0.3, 0.5, blockMat, p[0], 0.15 + b * 0.31, p[1]);
        }
    });

    var steel = mat(0x8b8f96, 0.55, 0.6);
    var plank = mat(0x8a6a44, 0.95);
    [-4.4, -2.5].forEach(function (x) {
        box(0.09, 3.6, 0.09, steel, x, 1.8, -4.9);
        box(0.09, 3.6, 0.09, steel, x, 1.8, -3.9);
    });
    [0.85, 1.9, 2.95].forEach(function (y) {
        box(1.95, 0.07, 0.07, steel, -3.45, y, -4.9);
        box(1.95, 0.07, 0.07, steel, -3.45, y, -3.9);
        box(1.1, 0.05, 0.32, plank, -3.45, y + 0.05, -4.55);
    });
    box(2.0, 2.7, 0.05, mat(0x3c4852, 1), -4.1, 1.35, -4.4).rotation.y = 0.25;

    /* ---------------- 塔吊剪影 ---------------- */
    var craneMat = mat(0x3a3f46, 0.8, 0.4);
    box(0.55, 9.5, 0.55, craneMat, -9.4, 4.75, -10.2);
    box(7.6, 0.28, 0.32, craneMat, -5.9, 9.1, -10.2);
    box(1.9, 0.28, 0.32, craneMat, -10.5, 9.1, -10.2);
    box(0.22, 1.3, 0.22, craneMat, -2.4, 8.5, -10.2);
    box(0.05, 3.2, 0.05, craneMat, -2.4, 6.6, -10.2);
    box(0.5, 0.22, 0.3, mat(0x2f333a, 0.8), -2.4, 5.0, -10.2);
    var beacon = box(0.16, 0.16, 0.16, new THREE.MeshBasicMaterial({ color: 0x5a1414 }), -2.4, 9.3, -10.2);

    /* ---------------- 板房 ---------------- */
    var cabinTex = canvasTex(128, 128, function (c, w, h) {
        c.fillStyle = '#5b6771';
        c.fillRect(0, 0, w, h);
        for (var x = 0; x < w; x += 8) {
            c.fillStyle = (x / 8) % 2 ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.12)';
            c.fillRect(x, 0, 4, h);
        }
        c.fillStyle = 'rgba(20,24,28,.25)';
        c.fillRect(0, h - 16, w, 16);
    });
    cabinTex.wrapS = cabinTex.wrapT = THREE.RepeatWrapping;
    cabinTex.repeat.set(2, 1);
    var cabinMat = new THREE.MeshStandardMaterial({ map: cabinTex, color: 0xffffff, roughness: 0.8, metalness: 0.1 });
    var cabinInner = new THREE.MeshStandardMaterial({ map: cabinTex, color: 0xb4ab9c, roughness: 0.92 });
    /* 四面墙留出 1.02 宽的门洞，门后能直接看到室内 */
    box(2.7, 2.3, 0.09, cabinMat, 3.6, 1.15, -3.0);
    box(0.09, 2.3, 2.2, cabinMat, 2.29, 1.15, -1.95);
    box(0.09, 2.3, 2.2, cabinMat, 4.91, 1.15, -1.95);
    box(1.58, 2.3, 0.09, cabinMat, 4.16, 1.15, -0.88);
    box(2.86, 0.12, 2.34, mat(0x444b53, 0.9), 3.6, 2.36, -1.95);
    box(2.6, 0.14, 2.1, mat(0x2e3339, 0.95), 3.6, 0.07, -1.95);
    box(1.9, 0.62, 0.05, cabinInner, 3.7, 1.5, -2.94);
    box(1.2, 0.05, 0.32, mat(0x7a5f3a, 0.95), 3.7, 1.62, -2.86);
    box(0.32, 0.22, 0.04, mat(0xcfc5a8, 0.9), 3.65, 1.76, -2.88);
    box(0.34, 0.24, 0.03, mat(0xbfb394, 0.9), 3.9, 1.77, -2.88).rotation.z = -0.12;

    var doorPivot = new THREE.Group();
    doorPivot.position.set(2.35, 0.42, -0.82);
    scene.add(doorPivot);
    var doorMat = mat(0x6b7782, 0.75, 0.15);
    var door = box(1.02, 1.86, 0.06, doorMat, 0.51, 0.93, 0, doorPivot);
    box(0.05, 0.16, 0.05, mat(0x9aa2aa, 0.5, 0.6), 0.92, 0.95, 0.06, doorPivot);
    box(1.25, 0.22, 0.6, mat(0x4a5158, 0.9), 3.6, 0.11, -0.55);

    var keypadMat = mat(0x262b31, 0.7, 0.2);
    box(0.26, 0.36, 0.1, keypadMat, 4.35, 1.42, -0.8);
    var keypadLed = box(0.16, 0.08, 0.05, new THREE.MeshBasicMaterial({ color: 0x1e2a2e }), 4.35, 1.5, -0.74);

    /* 板房内部 */
    box(1.5, 0.6, 0.7, mat(0x6b5335, 0.95), 3.95, 0.62, -2.25);
    var recorder = box(0.34, 0.18, 0.24, mat(0x2c3036, 0.6, 0.3), 3.6, 0.98, -1.75);
    var recLed = box(0.05, 0.03, 0.02, new THREE.MeshBasicMaterial({ color: 0x441111 }), 3.7, 1.03, -1.62);
    box(0.34, 0.02, 0.22, mat(0x17191c, 0.9), 3.6, 1.08, -1.75);
    box(0.3, 0.01, 0.4, mat(0xd6ccb2, 0.9), 4.05, 0.93, -2.2).rotation.y = 0.2;
    var mug = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.11, 12), mat(0xd9d2c2, 0.7));
    mug.position.set(4.2, 0.98, -2.05);
    scene.add(mug);
    var cabinBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), new THREE.MeshBasicMaterial({ color: 0x3a3128 }));
    cabinBulb.position.set(3.8, 2.05, -1.95);
    scene.add(cabinBulb);

    /* 屋里的第二个人：靠坐在门内，正对门口 */
    var workerCloth = mat(0x5c6774, 0.95);
    var workerSkin = mat(0xc4ad99, 0.95);
    var workerTorso = box(0.52, 0.64, 0.32, workerCloth, 3.12, 0.48, -1.5);
    workerTorso.rotation.x = -0.12;
    var workerHead = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), workerSkin);
    workerHead.position.set(3.12, 0.92, -1.46);
    workerHead.rotation.z = 0.42;
    scene.add(workerHead);
    box(0.16, 0.16, 0.64, workerCloth, 3.0, 0.22, -1.15);
    box(0.16, 0.16, 0.64, workerCloth, 3.24, 0.22, -1.15);
    box(0.13, 0.5, 0.13, workerCloth, 3.43, 0.5, -1.4).rotation.z = -0.22;
    box(0.02, 0.22, 0.02, mat(0x2a2f36, 0.8), 3.03, 0.76, -1.33);
    box(0.02, 0.22, 0.02, mat(0x2a2f36, 0.8), 3.21, 0.76, -1.33);

    /* 工牌：第七天国 · 外包 · 443 */
    var badgeTex = canvasTex(256, 192, function (c, w, h) {
        c.fillStyle = '#e8e2d2';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#1b2530';
        c.fillRect(0, 0, w, 36);
        c.fillStyle = '#dfe7ee';
        c.font = 'bold 17px "Courier New",monospace';
        c.textAlign = 'center';
        c.fillText('SEVENTH HEAVEN', w / 2, 25);
        c.fillStyle = '#3a3a3a';
        c.font = 'bold 14px "Courier New",monospace';
        c.fillText('OUTSOURCE DIVISION', w / 2, 68);
        c.fillStyle = '#111';
        c.font = 'bold 54px "Courier New",monospace';
        c.fillText('443', w / 2, 136);
        c.fillStyle = '#6b6b6b';
        c.font = '12px "Courier New",monospace';
        c.fillText('EMPLOYEE ID', w / 2, 166);
    });
    var badgeMat = new THREE.MeshBasicMaterial({ map: badgeTex });
    var badge = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.195), badgeMat);
    badge.position.set(3.12, 0.6, -1.315);
    badge.rotation.z = -0.03;
    scene.add(badge);

    /* ---------------- 杂物 ---------------- */
    var crateMat = mat(0x7a5f3a, 0.95);
    box(1.15, 0.8, 0.9, crateMat, -3.3, 0.4, -1.05);
    box(0.85, 0.62, 0.7, mat(0x6a5233, 0.95), -3.15, 1.1, -1.1, scene).rotation.y = 0.12;
    var boardPaper = canvasTex(256, 160, function (c, w, h) {
        c.fillStyle = '#d8cfb8';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#22201c';
        c.font = 'bold 22px monospace';
        c.fillText('NIGHT SHIFT', 18, 36);
        c.fillStyle = '#b03a2e';
        c.font = 'bold 58px monospace';
        c.fillText('3', 22, 108);
        c.fillStyle = '#3a352c';
        c.font = '15px monospace';
        c.fillText('MEN ON SITE', 20, 140);
        c.strokeStyle = 'rgba(60,50,40,.35)';
        c.strokeRect(6, 6, w - 12, h - 12);
    });
    var board = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.55), new THREE.MeshStandardMaterial({ map: boardPaper, roughness: 0.9 }));
    board.position.set(-3.02, 1.56, -0.92);
    board.rotation.set(-0.95, 0.06, 0);
    scene.add(board);

    var noticeTex = canvasTex(256, 200, function (c, w, h) {
        c.fillStyle = '#cfc6ad';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#201d18';
        c.font = 'bold 18px monospace';
        c.fillText('SAFETY NOTICE', 16, 30);
        c.font = '14px monospace';
        c.fillText('NIGHT CREW: 3', 16, 62);
        c.fillText('NO ONE LEAVES ALONE', 16, 86);
        c.fillStyle = '#a03028';
        c.font = 'bold 54px monospace';
        c.fillText('0', 16, 150);
        c.fillStyle = '#3a352c';
        c.font = '13px monospace';
        c.fillText('SIGN-OUT TODAY', 78, 146);
    });
    var notice = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.0), new THREE.MeshStandardMaterial({ map: noticeTex, roughness: 0.95 }));
    notice.position.set(-4.45, 1.35, -1.55);
    notice.rotation.y = 0.38;
    scene.add(notice);
    box(0.07, 2.0, 0.07, mat(0x5a4a33, 0.95), -5.0, 1.0, -1.6);
    box(0.07, 2.0, 0.07, mat(0x5a4a33, 0.95), -3.9, 1.0, -1.6);

    var helmetMat = mat(0xd8a51e, 0.55);
    var helmet = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), helmetMat);
    helmet.scale.y = 0.85;
    helmet.position.set(-1.55, 0.13, 1.15);
    helmet.rotation.z = 0.12;
    scene.add(helmet);
    var rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.022, 8, 24), helmetMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(-1.55, 0.1, 1.15);
    scene.add(rim);

    var genTex = canvasTex(256, 128, function (c, w, h) {
        c.fillStyle = '#4a4f55';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#c9a227';
        for (var i = -h; i < w; i += 44) {
            c.beginPath();
            c.moveTo(i, h); c.lineTo(i + 22, h); c.lineTo(i + 22 + h, 0); c.lineTo(i + h, 0);
            c.closePath(); c.fill();
        }
        c.fillStyle = 'rgba(20,22,24,.55)';
        c.fillRect(0, 92, w, 36);
    });
    var gen = box(0.95, 0.8, 1.25, new THREE.MeshStandardMaterial({ map: genTex, roughness: 0.8, metalness: 0.2 }), 1.35, 0.42, -0.75);
    box(0.16, 0.16, 0.06, new THREE.MeshBasicMaterial({ color: 0x331414 }), 1.35, 0.72, -0.11);
    box(0.8, 0.06, 0.06, mat(0x22262a, 0.8, 0.4), 1.35, 0.9, -0.75);
    box(0.5, 0.5, 0.2, mat(0x3e4348, 0.85, 0.3), 0.85, 0.28, -0.75);

    var barrelMat = mat(0x3f5a6b, 0.8, 0.2);
    [[4.95, 0.45, 0.6], [5.15, 0.45, 1.35]].forEach(function (p) {
        var b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.9, 16), barrelMat);
        b.position.set(p[0], p[1], p[2]);
        scene.add(b);
    });

    var coneMat = mat(0xc2551c, 0.75);
    var coneBaseMat = mat(0x2f2b26, 0.9);
    var coneBandMat = mat(0xd9d3c5, 0.7);
    [[-0.9, 3.3], [0.75, 3.8], [2.5, 3.1]].forEach(function (p) {
        box(0.42, 0.05, 0.42, coneBaseMat, p[0], 0.025, p[1]);
        var cone = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.2, 0.58, 14), coneMat);
        cone.position.set(p[0], 0.34, p[1]);
        scene.add(cone);
        var band = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.145, 0.11, 14), coneBandMat);
        band.position.set(p[0], 0.4, p[1]);
        scene.add(band);
    });

    var palletWood = mat(0x9a7a4e, 0.95);
    box(1.0, 0.06, 0.92, palletWood, -4.35, 0.15, 0.55);
    [-0.3, 0, 0.3].forEach(function (z) {
        box(1.0, 0.09, 0.1, mat(0x7d613c, 0.95), -4.35, 0.07, 0.55 + z);
    });

    var rebarMat = mat(0x6a6f76, 0.7, 0.5);
    for (var rb = 0; rb < 7; rb++) {
        var bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.6, 8), rebarMat);
        bar.rotation.x = Math.PI / 2;
        bar.position.set(-5.6 + rb * 0.06, 0.07 + (rb % 3) * 0.045, -2.9);
        scene.add(bar);
    }

    /* 拖拽痕迹 */
    var markTex = canvasTex(256, 512, function (c, w, h) {
        c.clearRect(0, 0, w, h);
        for (var i = 0; i < 40; i++) {
            c.fillStyle = 'rgba(24,12,10,' + (0.05 + Math.random() * 0.12) + ')';
            c.beginPath();
            c.ellipse(w / 2 + (Math.random() - 0.5) * 70, 20 + Math.random() * h, 6 + Math.random() * 18, 24 + Math.random() * 50, 0, 0, Math.PI * 2);
            c.fill();
        }
    });
    var marks = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 4.6), new THREE.MeshBasicMaterial({ map: markTex, transparent: true, opacity: 0.55, depthWrite: false }));
    marks.rotation.x = -Math.PI / 2;
    marks.rotation.z = -0.55;
    marks.position.set(1.3, 0.012, 0.9);
    scene.add(marks);

    /* ---------------- 灯光 ---------------- */
    scene.add(new THREE.HemisphereLight(0x44536b, 0x0b0a09, 0.85));
    var moon = new THREE.DirectionalLight(0x9fb6ff, 0.52);
    moon.position.set(-7, 11, 5);
    scene.add(moon);
    var workLight = new THREE.PointLight(0xffc98a, 0, 16, 1.6);
    workLight.position.set(-2.4, 3.3, -2.2);
    scene.add(workLight);
    var workBulb = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: 0x3a3128 }));
    workBulb.position.copy(workLight.position);
    scene.add(workBulb);
    var cabinLight = new THREE.PointLight(0xffd6a0, 0, 8, 2);
    cabinLight.position.set(3.8, 1.9, -2.0);
    scene.add(cabinLight);
    var beaconLight = new THREE.PointLight(0xff3a2a, 0, 7, 2);
    beaconLight.position.set(-2.4, 9.3, -10.2);
    scene.add(beaconLight);

    /* ---------------- 交互 ---------------- */
    var raycaster = new THREE.Raycaster();
    var pointer = new THREE.Vector2();

    function hitBox(id, w, h, d, x, y, z) {
        var m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
        m.position.set(x, y, z);
        m.userData.id = id;
        scene.add(m);
        return m;
    }
    var hitHelmet = hitBox('helmet', 0.55, 0.4, 0.55, -1.55, 0.2, 1.15);
    var hitBoard = hitBox('clipboard', 0.95, 0.7, 0.5, -3.02, 1.55, -0.95);
    var hitNotice = hitBox('notice', 1.5, 1.2, 0.5, -4.45, 1.4, -1.55);
    var hitGen = hitBox('generator', 1.2, 1.0, 1.5, 1.35, 0.5, -0.75);
    var hitKeypad = hitBox('keypad', 0.42, 0.5, 0.35, 4.35, 1.42, -0.78);
    var hitRecorder = hitBox('recorder', 0.5, 0.4, 0.45, 3.6, 1.0, -1.75);
    var hitWorker = hitBox('worker', 0.95, 1.25, 1.0, 3.12, 0.62, -1.25);
    var hitMarks = hitBox('marks', 1.7, 0.1, 3.2, 1.3, 0.05, 0.9);
    var hitDoor = hitBox('door', 1.1, 2.0, 0.4, 2.9, 1.35, -0.8);

    function pickAt(x, y) {
        pointer.set((x / window.innerWidth) * 2 - 1, -(y / window.innerHeight) * 2 + 1);
        raycaster.setFromCamera(pointer, camera);
        var order = [hitKeypad, hitGen, hitHelmet, hitBoard, hitNotice, hitMarks];
        for (var i = 0; i < order.length; i++) {
            if (raycaster.intersectObject(order[i], false).length) return order[i].userData.id;
        }
        if (doorOpen) {
            if (raycaster.intersectObject(hitRecorder, false).length) return 'recorder';
            if (raycaster.intersectObject(hitWorker, false).length) return 'worker';
        }
        if (raycaster.intersectObject(hitDoor, false).length) return 'door';
        return null;
    }

    var hovering = null;
    var parallaxX = 0, parallaxY = 0, targetPX = 0, targetPY = 0;
    var powered = false, doorOpen = false, elapsed = 0;

    renderer.domElement.addEventListener('pointermove', function (e) {
        var hit = pickAt(e.clientX, e.clientY);
        if (hit !== hovering) {
            hovering = hit;
            renderer.domElement.style.cursor = hit ? 'pointer' : 'default';
        }
        targetPX = (e.clientX / window.innerWidth - 0.5) * 0.3;
        targetPY = (e.clientY / window.innerHeight - 0.5) * 0.16;
    });

    renderer.domElement.addEventListener('pointerup', function (e) {
        var hit = pickAt(e.clientX, e.clientY);
        if (hit) {
            document.dispatchEvent(new CustomEvent('site:pick', { detail: { id: hit } }));
        }
    });

    window.SiteScene = {
        setPower: function (on) {
            powered = !!on;
            workLight.intensity = powered ? 1.35 : 0;
            workBulb.material.color.setHex(powered ? 0xffd9a0 : 0x3a3128);
            keypadLed.material.color.setHex(powered ? 0x3fe0b0 : 0x1e2a2e);
        },
        openDoor: function () {
            doorOpen = true;
            cabinLight.intensity = 1.1;
            cabinBulb.material.color.setHex(0xffd9a0);
        },
        isDoorOpen: function () { return doorOpen; }
    };

    /* ---------------- 循环 ---------------- */
    var last = performance.now();
    function tick(now) {
        requestAnimationFrame(tick);
        var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
        last = now;
        elapsed += dt;

        parallaxX += (targetPX - parallaxX) * 0.05;
        parallaxY += (targetPY - parallaxY) * 0.05;
        camera.position.x = basePos.x + parallaxX;
        camera.position.y = basePos.y - parallaxY;
        camera.lookAt(lookAt);

        if (doorOpen && doorPivot.rotation.y > -1.6) {
            doorPivot.rotation.y = Math.max(-1.6, doorPivot.rotation.y - dt * 3.2);
        }

        if (powered && !reduceMotion) {
            workLight.intensity = 1.2 + Math.sin(elapsed * 11) * 0.08 + (Math.random() < 0.03 ? -0.5 : 0);
        }
        if (!reduceMotion) {
            var blink = (Math.sin(elapsed * 3.4) > 0.2) ? 1 : 0.08;
            beacon.material.color.setRGB(0.45 * blink, 0.06 * blink, 0.05 * blink);
            beaconLight.intensity = 0.9 * blink;
            if (powered) {
                recLed.material.color.setHex((Math.sin(elapsed * 2.2) > 0) ? 0xff2a1a : 0x441111);
            }
        }

        renderer.render(scene, camera);
    }
    requestAnimationFrame(tick);

    window.addEventListener('resize', function () {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
})();
