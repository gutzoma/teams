# SoloBeis ⚾

Portal informativo de béisbol con scroll parallax 3D, panel de administración y backend PHP + MySQL.

## Stack

| Capa       | Tecnología                                        |
|------------|---------------------------------------------------|
| Frontend   | React 18 + Vite, Three.js (R3F), GSAP, Framer Motion, Lenis, TailwindCSS |
| Backend    | PHP 8.3 (FPM), REST API sin framework             |
| Base datos | MySQL 8.0                                         |
| Proxy      | Nginx (reverse proxy + static files)              |
| Container  | Docker + Docker Compose                           |

## Levantar el proyecto

```bash
# 1. Clonar / entrar al directorio
cd solobeis

# 2. Construir e iniciar todos los servicios
docker compose up --build -d

# 3. Esperar ~30 seg a que MySQL inicialice
# Luego abre http://localhost
```

## Accesos

| URL                        | Descripción                 |
|----------------------------|-----------------------------|
| `http://localhost`         | Sitio público               |
| `http://localhost/admin`   | Panel de administración     |
| `http://localhost/api/news`| API REST                    |

**Credenciales admin por defecto:**
- Email: `admin@solobeis.com`
- Contraseña: `password`

## Estructura del proyecto

```
solobeis/
├── docker-compose.yml
├── nginx/default.conf          ← Reverse proxy
├── mysql/init.sql              ← Schema + datos de muestra
├── backend/                    ← PHP REST API
│   ├── Dockerfile
│   ├── index.php               ← Router principal
│   ├── config/database.php
│   ├── helpers/{jwt,response}.php
│   ├── middleware/auth.php
│   └── controllers/            ← Auth, News, Banner, Team, Player, Event, Upload
└── frontend/                   ← React App
    ├── Dockerfile
    ├── src/
    │   ├── components/         ← HeroScene (Three.js), Navbar, Footer, Cards
    │   ├── pages/              ← Home, News, NewsDetail, Teams, TeamDetail
    │   └── admin/              ← Login, Dashboard, Managers (CRUD)
    └── tailwind.config.js
```

## API Endpoints

```
POST   /api/auth/login
GET    /api/auth/me

GET    /api/news?category=&featured=&limit=&offset=
GET    /api/news/:id
POST   /api/news          [auth]
PUT    /api/news/:id      [auth]
DELETE /api/news/:id      [auth]

GET    /api/banners?position=
POST   /api/banners       [auth]
PUT    /api/banners/:id   [auth]
DELETE /api/banners/:id   [auth]

GET    /api/teams
GET    /api/teams/:id
POST   /api/teams         [auth]
PUT    /api/teams/:id     [auth]
DELETE /api/teams/:id     [auth]

GET    /api/players?team_id=
POST   /api/players       [auth]
PUT    /api/players/:id   [auth]
DELETE /api/players/:id   [auth]

GET    /api/events?upcoming=1
POST   /api/events        [auth]
PUT    /api/events/:id    [auth]
DELETE /api/events/:id    [auth]

POST   /api/upload        [auth] ← Sube imagen, retorna URL
```

## Efectos visuales

- **Three.js Hero**: Escena 3D con béisbol animado, estadio, luces y partículas
- **Smooth scroll**: Lenis para scroll suavizado
- **GSAP ScrollTrigger**: Animaciones por secciones al hacer scroll
- **Parallax 3D Cards**: Tilt con mouse tracking en tarjetas de noticias y equipos
- **Cursor personalizado**: Cursor animado con lag
- **Contadores animados**: Números que incrementan al entrar en viewport
- **Framer Motion**: Transiciones de página y modales

## Detener

```bash
docker compose down
docker compose down -v  # También elimina datos de MySQL
```
