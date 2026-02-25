// Конфигурация
let scene, camera, renderer, currentObject, mouse, raycaster;
let mode = 0;
const canvas = document.querySelector('#scene');

const data = [
    { title: "НЕЙРО_ОБЛАКО", desc: "5000 частиц. Мышь разгоняет их в стороны, создавая эффект пустоты." },
    { title: "СИНГУЛЯРНОСТЬ", desc: "Геометрический узел Тор-а, деформирующийся под гравитацией курсора." },
    { title: "КРИСТАЛЛ", desc: "Жесткая низкополигональная форма со световыми преломлениями." }
];

function init() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);

    mouse = new THREE.Vector2();
    raycaster = new THREE.Raycaster();

    createObject(0);
    addLights();
    animate();
}

function addLights() {
    const pointLight = new THREE.PointLight(0x00f2ff, 2, 100);
    pointLight.position.set(5, 5, 5);
    scene.add(pointLight, new THREE.AmbientLight(0x404040));
}

function createObject(index) {
    if (currentObject) scene.remove(currentObject);

    if (index === 0) {
        // Режим: Частицы
        const geometry = new THREE.BufferGeometry();
        const vertices = [];
        for (let i = 0; i < 5000; i++) {
            vertices.push(THREE.MathUtils.randFloatSpread(10), THREE.MathUtils.randFloatSpread(10), THREE.MathUtils.randFloatSpread(10));
        }
        geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
        const material = new THREE.PointsMaterial({ color: 0x00f2ff, size: 0.03 });
        currentObject = new THREE.Points(geometry, material);
    } 
    else if (index === 1) {
        // Режим: Узел
        const geometry = new THREE.TorusKnotGeometry(1.5, 0.4, 200, 32);
        const material = new THREE.MeshPhongMaterial({ color: 0x00f2ff, wireframe: true });
        currentObject = new THREE.Mesh(geometry, material);
    }
    else if (index === 2) {
        // Режим: Кристалл
        const geometry = new THREE.IcosahedronGeometry(2, 0);
        const material = new THREE.MeshPhongMaterial({ color: 0xffffff, flatShading: true, wireframe: false });
        currentObject = new THREE.Mesh(geometry, material);
    }

    scene.add(currentObject);
}

function animate() {
    requestAnimationFrame(animate);

    const time = performance.now() * 0.001;
    
    if (currentObject) {
        currentObject.rotation.y += 0.005;
        currentObject.rotation.x += 0.002;

        // Логика взаимодействия (Разлет частиц или деформация)
        if (mode === 0) {
            const positions = currentObject.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                const v = new THREE.Vector3(positions[i], positions[i+1], positions[i+2]);
                const dist = v.distanceTo(new THREE.Vector3(mouse.x * 5, mouse.y * 5, 0));
                if (dist < 2) {
                    positions[i] += (v.x - mouse.x * 5) * 0.1;
                    positions[i+1] += (v.y - mouse.y * 5) * 0.1;
                }
            }
            currentObject.geometry.attributes.position.needsUpdate = true;
        }
        
        if (mode === 2) {
            currentObject.scale.setScalar(1 + Math.sin(time * 2) * 0.1);
        }
    }

    renderer.render(scene, camera);
}

// Переключение
document.querySelectorAll('.btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelector('.btn.active').classList.remove('active');
        btn.classList.add('active');
        
        mode = parseInt(btn.dataset.index);
        
        // Красивая анимация текста через GSAP
        gsap.to(".info-panel", { opacity: 0, duration: 0.3, onComplete: () => {
            document.getElementById('title').innerText = data[mode].title;
            document.getElementById('desc').innerText = data[mode].desc;
            createObject(mode);
            gsap.to(".info-panel", { opacity: 1, duration: 0.3 });
        }});
    });
});

window.addEventListener('mousemove', (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
});

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

init();