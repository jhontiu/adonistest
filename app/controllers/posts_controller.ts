import type { HttpContext } from '@adonisjs/core/http'
import Post from '#models/post'
import { postValidator } from '#validators/post_validator'

export default class PostsController {
  async index({ view, auth, request }: HttpContext) {
    const page = request.input('page', 1)
    const posts = await Post.query()
      .where('user_id', auth.user!.id)
      .orderBy('created_at', 'desc')
      .paginate(page, 10)

    posts.baseUrl('/posts')
    return view.render('pages/posts/index', { posts })
  }

  create({ view }: HttpContext) {
    return view.render('pages/posts/create')
  }

  async store({ request, response, auth, session }: HttpContext) {
    const data = await request.validateUsing(postValidator)
    await Post.create({ ...data, userId: auth.user!.id })
    session.flash('success', 'Post created successfully!')
    return response.redirect('/posts')
  }

  async show({ view, params, auth }: HttpContext) {
    const post = await Post.query()
      .where('id', params.id)
      .where('user_id', auth.user!.id)
      .firstOrFail()
    return view.render('pages/posts/show', { post })
  }

  async edit({ view, params, auth }: HttpContext) {
    const post = await Post.query()
      .where('id', params.id)
      .where('user_id', auth.user!.id)
      .firstOrFail()
    return view.render('pages/posts/edit', { post })
  }

  async update({ request, response, params, auth, session }: HttpContext) {
    const post = await Post.query()
      .where('id', params.id)
      .where('user_id', auth.user!.id)
      .firstOrFail()
    const data = await request.validateUsing(postValidator)
    await post.merge(data).save()
    session.flash('success', 'Post updated successfully!')
    return response.redirect('/posts')
  }

  async destroy({ params, auth, response, session }: HttpContext) {
    const post = await Post.query()
      .where('id', params.id)
      .where('user_id', auth.user!.id)
      .firstOrFail()
    await post.delete()
    session.flash('success', 'Post deleted successfully!')
    return response.redirect('/posts')
  }
}
