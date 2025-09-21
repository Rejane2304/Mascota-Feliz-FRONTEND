# Mascota Feliz - Frontend

## Descripción
Mascota Feliz es una aplicación web para la gestión y adopción de mascotas. Permite a administradores y usuarios interactuar con el sistema de registro, adopción y gestión de mascotas, utilizando React, Chakra UI y una API propia.

## Características principales
- **Web FULL RESPONSIVE** (Chakra UI y media queries)
- **Arquitectura modular** y fácil de comprender
- **Navegación protegida** para administrador
- **Gestión completa de mascotas** (listado, registro, edición, eliminación)
- **Sistema de adopciones** con estados (pendiente, aprobada, rechazada)
- **Autenticación de usuarios** con JWT
- **Roles diferenciados** (admin/usuario)
- **Formularios validados** con feedback visual
- **Subida de imágenes** a Cloudinary
- **Custom hooks** (`useAuth`, `usePetUpdate`) y contextos globales
- **Optimización de rendimiento** (useCallback, React.memo)

## Tecnologías utilizadas

### Frontend
- **React 18.2** - Librería principal
- **Chakra UI 2.8** - Framework de componentes UI
- **React Router DOM 6.22** - Navegación
- **Axios 1.11** - Cliente HTTP
- **Vite 7.1** - Herramienta de build
- **Sass 1.92** - Preprocesador CSS
- **ESLint + Prettier** - Linting y formateo

### Backend (Repositorio separado)
- **Node.js + Express** - Servidor
- **MongoDB** - Base de datos
- **Cloudinary** - Almacenamiento de imágenes
- **JWT** - Autenticación


## Arquitectura y Estructura del Proyecto

```
src/
├── components/          # Componentes reutilizables
│   ├── Navbar.jsx      # Barra de navegación
│   ├── Footer.jsx      # Pie de página
│   ├── PetCard.jsx     # Tarjeta de mascota
│   ├── PetForm.jsx     # Formulario de mascotas
│   ├── UserForm.jsx    # Formulario de usuarios
│   ├── AuthModal.jsx   # Modal de autenticación
│   ├── MobileMenu.jsx  # Menú móvil
│   └── AdoptConfirmModal.jsx
├── pages/              # Páginas principales
│   ├── Home.jsx        # Página de inicio
│   ├── Login.jsx       # Iniciar sesión
│   ├── Register.jsx    # Registro de usuarios
│   ├── Profile.jsx     # Perfil de usuario
│   ├── PetList.jsx     # Lista de mascotas
│   ├── PetDetail.jsx   # Detalle de mascota
│   ├── Contact.jsx     # Formulario de contacto
│   ├── AdminPets.jsx   # Gestión de mascotas (admin)
│   ├── AdminUsers.jsx  # Gestión de usuarios (admin)
│   └── AdminAdoptions.jsx # Gestión de adopciones (admin)
├── context/            # Contextos globales
│   ├── AuthContext.jsx # Contexto de autenticación
│   ├── PetUpdateContext.js # Contexto de actualización
│   └── usePetUpdate.js # Hook personalizado
├── hooks/              # Custom hooks
│   └── useAuth.js      # Hook de autenticación
├── services/           # Servicios de API
│   └── api.js          # Funciones de API
├── utils/              # Utilidades
│   ├── statusHelpers.js
│   ├── genderHelpers.js
│   └── nameHelpers.js
├── styles/             # Estilos
│   ├── global.scss     # Estilos globales
│   └── Navbar.scss     # Estilos específicos
└── assets/             # Recursos estáticos
    ├── logo.png
    └── mascota-feliz.png
```

## API Endpoints

### Mascotas
- `GET /api/pets` — Listar todas las mascotas
- `GET /api/pets/:id` — Obtener detalles de una mascota
- `POST /api/pets` — Registrar nueva mascota (admin)
- `PUT /api/pets/:id` — Editar mascota (admin)
- `DELETE /api/pets/:id` — Eliminar mascota (admin)

### Usuarios
- `GET /api/users` — Listar usuarios (admin)
- `GET /api/users/me` — Perfil del usuario actual
- `POST /api/users/register` — Registrar usuario
- `POST /api/users/login` — Iniciar sesión
- `PUT /api/users/:id` — Editar usuario (admin)
- `DELETE /api/users/:id` — Eliminar usuario (admin)

### Adopciones
- `GET /api/adoptions` — Listar adopciones (admin)
- `GET /api/adoptions/mine` — Mis adopciones (usuario)
- `POST /api/adoptions` — Solicitar adopción
- `PUT /api/adoptions/:id/approve` — Aprobar adopción (admin)
- `PUT /api/adoptions/:id/reject` — Rechazar adopción (admin)
- `PUT /api/adoptions/:id/desadoptar` — Desadoptar mascota


## Instalación y Configuración

### Prerrequisitos
- **Node.js** (versión 18 o superior)
- **npm** o **yarn**
- **Git**

### 1. Configuración del Backend
Primero, clona y configura el backend:

```bash
git clone https://github.com/Rejane2304/Mascota-Feliz-BACKEND.git
cd Mascota-Feliz-BACKEND

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
```

**Configura las variables de entorno en `.env`:**
```env
PORT=3000
MONGODB_URI=tu-uri-mongodb
JWT_SECRET=tu-secreto-jwt
CLOUDINARY_URL=tu-url-cloudinary
```

**Inicia el servidor:**
```bash
# Iniciar el servidor backend
npm run dev
```

### 2. Configuración del Frontend

```bash
# Clonar el repositorio del frontend
git clone https://github.com/Rejane2304/Mascota-Feliz-FRONTEND.git
cd Mascota-Feliz-FRONTEND

# Instalar dependencias
npm install

# Iniciar el servidor de desarrollo
npm run dev
```

### 3. Acceso a la aplicación
- **Frontend**: http://localhost:5173 (o el siguiente puerto disponible)
- **Backend API**: http://localhost:3000

## Scripts Disponibles

```bash
# Desarrollo
npm run dev          # Inicia servidor de desarrollo
npm run build        # Construye para producción
npm run preview      # Preview del build de producción
npm run lint         # Ejecuta ESLint para revisar código
```

## Uso de la Aplicación

### Para Usuarios Generales

#### 1. Navegación por Mascotas
- **Lista de Mascotas**: Visualiza todas las mascotas disponibles para adopción
- **Filtros**: Filtra por especie (perros, gatos) y estado (disponible, en proceso, adoptado)
- **Detalle de Mascota**: Haz clic en cualquier mascota para ver información completa

##### Rutas principales:
```
http://localhost:5173/pets          # Lista de mascotas
http://localhost:5173/pets/:id      # Detalle específico
```

#### 2. Proceso de Adopción
1. **Registro**: Crea una cuenta con tus datos
2. **Login**: Inicia sesión en la plataforma
3. **Explorar**: Navega por las mascotas disponibles
4. **Solicitar Adopción**: Haz clic en "Adoptar" en la mascota deseada
5. **Seguimiento**: Revisa el estado en tu perfil

### Para Administradores

#### Panel de Administración
Acceso: `http://localhost:5173/admin` (requiere autenticación como admin)

**Gestión de Mascotas**:
- Agregar nuevas mascotas al sistema
- Editar información de mascotas existentes
- Actualizar estados de adopción
- Subir y gestionar imágenes

**Gestión de Adopciones**:
- Ver todas las solicitudes de adopción
- Aprobar o rechazar solicitudes
- Revertir adopciones si es necesario
- Comunicarse con adoptantes

**Gestión de Usuarios**:
- Ver lista de usuarios registrados
- Gestionar permisos y roles
- Moderación de contenido

### Funcionalidades Clave

#### Autenticación
##### Endpoints principales:
```
POST /auth/login     # Iniciar sesión
POST /auth/register  # Registro de usuario
GET  /auth/profile   # Perfil del usuario
```

#### Gestión de Mascotas
##### Ejemplo de filtrado:
```javascript
const filteredPets = pets.filter(pet => 
  pet.especie === selectedSpecies && 
  pet.estado === selectedStatus
);
```

#### Gestión de Estados
- **Disponible**: Mascota lista para adopción
- **En Proceso**: Solicitud de adopción en revisión
- **Adoptado**: Mascota ya adoptada exitosamente


## Ejemplos de Uso

### Registrar una mascota (Admin)
##### Estructura de datos:
```javascript
const nuevaMascota = {
  nombre: "Luna",
  especie: "gato",
  raza: "Siamés",
  edad: 2,
  sexo: "hembra",
  descripcion: "Gata muy cariñosa y juguetona",
  estado: "disponible",
  imagen: "archivo-imagen.jpg"
};

##### Llamada a la API:
```javascript
fetch('http://localhost:3000/mascotas', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify(nuevaMascota)
});
```

**Pasos en la interfaz**:
1. Accede a la página de administración de mascotas (`/admin/pets`)
2. Haz clic en "Registrar" y completa el formulario
3. Guarda y la mascota aparecerá en la lista

### Solicitar adopción (Usuario)
##### Estructura de solicitud:
```javascript
const adopcionData = {
  petId: "64f123abc456def789012345",
  mensaje: "Me encantaría adoptar a Luna, tengo experiencia con gatos."
};

##### Envío de solicitud:
```javascript
fetch('http://localhost:3000/adopciones', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify(adopcionData)
});
```

**Pasos en la interfaz**:
1. Accede a la lista de mascotas (`/pets`)
2. Selecciona una mascota y haz clic en "Adoptar"
3. Confirma la adopción. Si no has iniciado sesión, se te pedirá que lo hagas

### Filtrar mascotas
##### Implementación del filtro:
```javascript
const [filtros, setFiltros] = useState({
  especie: 'todos',
  estado: 'disponible'
});

const mascotasFiltradas = mascotas.filter(mascota => {
  const cumpleEspecie = filtros.especie === 'todos' || mascota.especie === filtros.especie;
  const cumpleEstado = filtros.estado === 'todos' || mascota.estado === filtros.estado;
  return cumpleEspecie && cumpleEstado;
});
```

### Gestión de usuarios (Admin)
- Accede a `/admin/users` para ver, registrar, editar o eliminar usuarios
- Los formularios validan duplicidad de nombre y email

### Formulario de contacto
- Accede a `/contact` y envía un mensaje a los administradores

**Nota:** El formulario de contacto es solo una simulación académica. Los mensajes enviados no se entregan realmente a ningún administrador ni correo electrónico; únicamente muestran una confirmación en pantalla para fines de demostración.


## Desarrollo y Buenas Prácticas

### Linting y Formateo
- **ESLint**: Configurado para detectar errores y aplicar buenas prácticas de React
- **Prettier**: Mantiene consistencia en el formato del código
- **Configuración**: Ambos configurados para usar comillas dobles y reglas estrictas

**Comandos útiles:**
```bash
# Revisar errores y advertencias
npx eslint .

# Formatear todos los archivos
npx prettier --write .
```

### Estructura y Organización
- Mantén la estructura de carpetas y nombres consistente
- Revisa los componentes reutilizables antes de crear nuevos
- Usa nombres descriptivos para funciones y variables
- Implementa componentes modulares y reutilizables

### Responsive Design
La aplicación está diseñada para funcionar correctamente en dispositivos móviles y escritorio. Puedes comprobarlo usando las herramientas de desarrollo del navegador.

**Breakpoints utilizados**:

**Chakra UI (por defecto)**:
- Mobile (base): 0px - 479px
- Small (sm): 480px - 767px  
- Medium (md): 768px - 991px
- Large (lg): 992px - 1279px
- Extra Large (xl): 1280px+

**SCSS personalizado**:
- Mobile: < 600px
- Tablet/Desktop: 600px - 900px
- Desktop: > 900px

## Contribuciones

### Cómo contribuir
1. Fork el repositorio
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Confirma tus cambios (`git commit -m 'Añadir nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

### Estándares de código
- Utiliza ESLint y Prettier para mantener consistencia
- Sigue las convenciones de nomenclatura de React
- Comenta el código complejo
- Escribe commits descriptivos en español

## Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo `LICENSE` para más detalles.

## Contacto y Créditos

**Desarrolladora**: Rejane Rodrigues  
**Proyecto**: Mascota Feliz - Sistema de Adopción de Mascotas  
**Curso**: RTC React  
**GitHub**: [@Rejane2304](https://github.com/Rejane2304)

### Repositorios del proyecto
- **Frontend**: [Mascota-Feliz-FRONTEND](https://github.com/Rejane2304/Mascota-Feliz-FRONTEND)
- **Backend**: [Mascota-Feliz-BACKEND](https://github.com/Rejane2304/Mascota-Feliz-BACKEND)

---

*Mascota Feliz - Conectando corazones con patitas* 🐾 ❤️

---


