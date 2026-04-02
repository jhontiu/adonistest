import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

const AuthController = () => import('#controllers/auth_controller')
const DashboardController = () => import('#controllers/dashboard_controller')
const PostsController = () => import('#controllers/posts_controller')
const AdminUsersController = () => import('#controllers/admin/users_controller')
const ProfileController = () => import('#controllers/profile_controller')

// Redirect root to dashboard or login
router.on('/').redirectToPath('/dashboard')

// Auth routes (guests only)
router
  .group(() => {
    router.get('/login', [AuthController, 'showLogin']).as('auth.login')
    router.get('/register', [AuthController, 'showRegister']).as('auth.register')
    router.post('/login', [AuthController, 'login'])
    router.post('/register', [AuthController, 'register'])
  })
  .use(middleware.guest())

router.post('/logout', [AuthController, 'logout']).as('auth.logout').use(middleware.auth())

// Protected routes
router
  .group(() => {
    router.get('/dashboard', [DashboardController, 'index']).as('dashboard')

    // Profile
    router.get('/profile', [ProfileController, 'show']).as('profile')
    router.put('/profile', [ProfileController, 'update']).as('profile.update')

    // Admin routes
    router
      .group(() => {
        router.get('/admin/users', [AdminUsersController, 'index']).as('admin.users.index')
        router.get('/admin/users/create', [AdminUsersController, 'create']).as('admin.users.create')
        router.post('/admin/users', [AdminUsersController, 'store']).as('admin.users.store')
        router.get('/admin/users/:id/edit', [AdminUsersController, 'edit']).as('admin.users.edit')
        router.put('/admin/users/:id', [AdminUsersController, 'update']).as('admin.users.update')
        router.delete('/admin/users/:id', [AdminUsersController, 'destroy']).as('admin.users.destroy')
      })
      .use(middleware.admin())

    // Posts CRUD
    router.get('/posts', [PostsController, 'index']).as('posts.index')
    router.get('/posts/create', [PostsController, 'create']).as('posts.create')
    router.post('/posts', [PostsController, 'store']).as('posts.store')
    router.get('/posts/:id', [PostsController, 'show']).as('posts.show')
    router.get('/posts/:id/edit', [PostsController, 'edit']).as('posts.edit')
    router.put('/posts/:id', [PostsController, 'update']).as('posts.update')
    router.delete('/posts/:id', [PostsController, 'destroy']).as('posts.destroy')
  })
  .use(middleware.auth())
