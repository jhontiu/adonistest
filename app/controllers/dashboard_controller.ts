import type { HttpContext } from '@adonisjs/core/http'
import Post from '#models/post'

export default class DashboardController {
  async index({ view, auth }: HttpContext) {
    const user = auth.user!
    const totalPosts = await Post.query().where('user_id', user.id).count('* as total')
    const publishedPosts = await Post.query()
      .where('user_id', user.id)
      .where('status', 'published')
      .count('* as total')
    const draftPosts = await Post.query()
      .where('user_id', user.id)
      .where('status', 'draft')
      .count('* as total')
    const recentPosts = await Post.query()
      .where('user_id', user.id)
      .orderBy('created_at', 'desc')
      .limit(5)

    return view.render('pages/dashboard', {
      stats: {
        totalPosts: Number(totalPosts[0].$extras.total),
        publishedPosts: Number(publishedPosts[0].$extras.total),
        draftPosts: Number(draftPosts[0].$extras.total),
      },
      recentPosts,
    })
  }
}
