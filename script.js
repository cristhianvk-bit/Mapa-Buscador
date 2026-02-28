document.addEventListener('DOMContentLoaded', () => {
    // Configuración de Firebase
    const firebaseConfig = {
        apiKey: "AIzaSyAS2WNnT_T7EgndsXQWmqXhB4VQjpAhVU0",
        authDomain: "mapbox-40df0.firebaseapp.com",
        databaseURL: "https://mapbox-40df0-default-rtdb.firebaseio.com",
        projectId: "mapbox-40df0",
        storageBucket: "mapbox-40df0.firebasestorage.app",
        messagingSenderId: "885755163412",
        appId: "1:885755163412:web:b50669806dfc058d6fc801",
        measurementId: "G-839H5YFN2X"
    };

    // Inicializar Firebase
    firebase.initializeApp(firebaseConfig);
    const database = firebase.database();

    // Elementos del DOM
    const puntoEstado = document.getElementById('puntoEstado');
    const textoEstado = document.getElementById('textoEstado');
    const valorLat = document.getElementById('valorLat');
    const valorLng = document.getElementById('valorLng');
    const horaActualizacion = document.getElementById('horaActualizacion');
    const haceTiempo = document.getElementById('haceTiempo');
    const btnCentrar = document.getElementById('btnCentrar');

    // Variables para el marcador y mapa
    let map, marker;
    let lastUpdateTimestamp = Date.now();

    // Configurar Mapbox
    mapboxgl.accessToken = window.MAPBOX_TOKEN;
    
    map = new mapboxgl.Map({
        container: 'map',
        style: 'mapbox://styles/mapbox/streets-v12',
        center: [-68.1193, -16.5000],
        zoom: 12
    });

    // Añadir controles de navegación
    map.addControl(new mapboxgl.NavigationControl(), 'top-right');
    map.addControl(new mapboxgl.ScaleControl({ maxWidth: 80, unit: 'metric' }), 'bottom-right');

    // Marcador personalizado
    marker = new mapboxgl.Marker({ color: '#667eea', scale: 1.2 })
        .setLngLat([-68.1193, -16.5000])
        .addTo(map);

    // Popup para el marcador
    const popup = new mapboxgl.Popup({ offset: 25 })
        .setHTML('<h4>CristhianPacsi</h4><p>Ubicación actual</p>');
    marker.setPopup(popup);

    // Referencia a la ubicación en Firebase
    const ubicacionRef = database.ref('ubicacion/CristhianPacsi');

    // Verificar conexión a Firebase
    const connectedRef = database.ref('.info/connected');
    connectedRef.on('value', (snap) => {
        if (snap.val() === true) {
            puntoEstado.className = 'punto-estado conectado';
            textoEstado.textContent = 'Conectado';
        } else {
            puntoEstado.className = 'punto-estado desconectado';
            textoEstado.textContent = 'Desconectado';
        }
    });

    // Función para actualizar el indicador "hace X tiempo"
    function actualizarHaceTiempo() {
        if (!lastUpdateTimestamp) return;
        const seconds = Math.floor((Date.now() - lastUpdateTimestamp) / 1000);
        if (seconds < 5) {
            haceTiempo.textContent = 'Justo ahora';
        } else if (seconds < 60) {
            haceTiempo.textContent = `Hace ${seconds} segundos`;
        } else {
            const minutes = Math.floor(seconds / 60);
            haceTiempo.textContent = `Hace ${minutes} minuto${minutes > 1 ? 's' : ''}`;
        }
    }

    // Actualizar cada segundo el tiempo transcurrido
    setInterval(actualizarHaceTiempo, 1000);

    // Escuchar cambios en la ubicación
    ubicacionRef.on('value', (snapshot) => {
        const data = snapshot.val();
        
        if (data && typeof data.lat === 'number' && typeof data.lng === 'number') {
            const { lat, lng } = data;
            lastUpdateTimestamp = Date.now();
            
            // Actualizar marcador
            marker.setLngLat([lng, lat]);
            
            // Mover la cámara suavemente (solo la primera vez o si está muy lejos)
            const currentCenter = map.getCenter();
            const distance = Math.sqrt(
                Math.pow(lng - currentCenter.lng, 2) + 
                Math.pow(lat - currentCenter.lat, 2)
            );
            if (distance > 0.01) { // Si se movió más de ~1km
                map.flyTo({ center: [lng, lat], zoom: 15, essential: true });
            }
            
            // Actualizar panel de información
            valorLat.textContent = lat.toFixed(6);
            valorLng.textContent = lng.toFixed(6);
            
            // Actualizar hora exacta
            const now = new Date();
            horaActualizacion.textContent = now.toLocaleTimeString('es-ES', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });
            
            actualizarHaceTiempo();
            
            // Actualizar popup
            popup.setHTML(`
                <h4>CristhianPacsi</h4>
                <p>Lat: ${lat.toFixed(6)}<br>Lng: ${lng.toFixed(6)}</p>
                <small>${now.toLocaleString('es-ES')}</small>
            `);
        } else {
            console.warn('Datos de ubicación no válidos:', data);
            textoEstado.textContent = 'Esperando datos...';
        }
    }, (error) => {
        console.error('Error en Firebase:', error);
        puntoEstado.className = 'punto-estado desconectado';
        textoEstado.textContent = 'Error de conexión';
    });

    // Botón centrar
    btnCentrar.addEventListener('click', () => {
        const currentLngLat = marker.getLngLat();
        map.flyTo({ center: [currentLngLat.lng, currentLngLat.lat], zoom: 15, essential: true });
    });

    // Manejar errores de mapa
    map.on('error', (e) => {
        console.error('Error en Mapbox:', e);
    });

    console.log('Aplicación inicializada correctamente');
});
