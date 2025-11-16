import React, { useState, useEffect } from 'react';
import { Camera, Plus, Edit2, Trash2, LogIn, LogOut, Menu, X } from 'lucide-react';

const DeportesGT = () => {
  const [articles, setArticles] = useState([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showAddArticle, setShowAddArticle] = useState(false);
  const [editingArticle, setEditingArticle] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('todas');
  
  const [credentials, setCredentials] = useState({ username: '', password: '' });
  const [newArticle, setNewArticle] = useState({
    title: '',
    category: 'futbol',
    content: '',
    image: '',
    author: 'Deportes GT'
  });

  const categories = [
    { id: 'todas', name: 'Todas', color: 'bg-blue-500' },
    { id: 'futbol', name: 'Fútbol', color: 'bg-green-500' },
    { id: 'basketball', name: 'Basketball', color: 'bg-orange-500' },
    { id: 'atletismo', name: 'Atletismo', color: 'bg-red-500' },
    { id: 'otros', name: 'Otros Deportes', color: 'bg-purple-500' }
  ];

  // Sistema de almacenamiento compatible con localStorage
  const storage = {
    async get(key) {
      try {
        const value = localStorage.getItem(key);
        return value ? { key, value } : null;
      } catch {
        return null;
      }
    },
    async set(key, value) {
      try {
        localStorage.setItem(key, value);
        return { key, value };
      } catch {
        return null;
      }
    },
    async delete(key) {
      try {
        localStorage.removeItem(key);
        return { key, deleted: true };
      } catch {
        return null;
      }
    },
    async list(prefix) {
      try {
        const keys = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith(prefix)) {
            keys.push(key);
          }
        }
        return { keys };
      } catch {
        return { keys: [] };
      }
    }
  };

  useEffect(() => {
    loadArticles();
  }, []);

  const loadArticles = async () => {
    try {
      const result = await storage.list('article:');
      if (result && result.keys && result.keys.length > 0) {
        const loadedArticles = await Promise.all(
          result.keys.map(async (key) => {
            try {
              const data = await storage.get(key);
              return data ? JSON.parse(data.value) : null;
            } catch {
              return null;
            }
          })
        );
        setArticles(loadedArticles.filter(a => a !== null).sort((a, b) => b.timestamp - a.timestamp));
      } else {
        await initializeArticles();
      }
    } catch (error) {
      await initializeArticles();
    }
  };

  const initializeArticles = async () => {
    const initialArticles = [
      {
        id: '1',
        title: 'Municipal Campeón del Torneo Apertura 2024',
        category: 'futbol',
        content: 'Los Rojos se coronan campeones tras vencer a Comunicaciones en la gran final. Un partido lleno de emociones que culminó 2-1 a favor del equipo escarlata.',
        image: 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=800&q=80',
        author: 'Deportes GT',
        timestamp: Date.now() - 3600000
      },
      {
        id: '2',
        title: 'Guatemala se Prepara para el Preolímpico de Basketball',
        category: 'basketball',
        content: 'La selección nacional inicia su concentración con miras al torneo preolímpico. El equipo entrenará en las instalaciones del Proyecto Gol.',
        image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=800&q=80',
        author: 'Deportes GT',
        timestamp: Date.now() - 7200000
      }
    ];
    
    for (const article of initialArticles) {
      try {
        await storage.set(`article:${article.id}`, JSON.stringify(article));
      } catch (error) {
        console.log('Error inicializando artículos');
      }
    }
    setArticles(initialArticles);
  };

  const handleLogin = () => {
    if (credentials.username === 'admin' && credentials.password === 'deportesgt2024') {
      setIsAdmin(true);
      setShowLogin(false);
      setCredentials({ username: '', password: '' });
    } else {
      alert('Credenciales incorrectas');
    }
  };

  const handleAddArticle = async () => {
    if (!newArticle.title || !newArticle.content) {
      alert('Por favor completa todos los campos obligatorios');
      return;
    }

    const article = {
      ...newArticle,
      id: Date.now().toString(),
      timestamp: Date.now()
    };
    
    try {
      await storage.set(`article:${article.id}`, JSON.stringify(article));
      setArticles([article, ...articles]);
      setNewArticle({ title: '', category: 'futbol', content: '', image: '', author: 'Deportes GT' });
      setShowAddArticle(false);
    } catch (error) {
      alert('Error al guardar el artículo');
    }
  };

  const handleEditArticle = async () => {
    if (!editingArticle.title || !editingArticle.content) {
      alert('Por favor completa todos los campos obligatorios');
      return;
    }

    try {
      await storage.set(`article:${editingArticle.id}`, JSON.stringify(editingArticle));
      setArticles(articles.map(a => a.id === editingArticle.id ? editingArticle : a));
      setEditingArticle(null);
    } catch (error) {
      alert('Error al actualizar el artículo');
    }
  };

  const handleDeleteArticle = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este artículo?')) {
      try {
        await storage.delete(`article:${id}`);
        setArticles(articles.filter(a => a.id !== id));
      } catch (error) {
        alert('Error al eliminar el artículo');
      }
    }
  };

  const handleImageUpload = (e, isEditing = false) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (isEditing) {
          setEditingArticle({ ...editingArticle, image: reader.result });
        } else {
          setNewArticle({ ...newArticle, image: reader.result });
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const filteredArticles = selectedCategory === 'todas' 
    ? articles 
    : articles.filter(a => a.category === selectedCategory);

  const getCategoryColor = (categoryId) => {
    return categories.find(c => c.id === categoryId)?.color || 'bg-gray-500';
  };

  const getCategoryName = (categoryId) => {
    return categories.find(c => c.id === categoryId)?.name || categoryId;
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('es-GT', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 via-blue-700 to-blue-800 text-white shadow-lg sticky top-0 z-40">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-4">
            <div className="flex items-center space-x-3">
              <div className="bg-white p-2 rounded-lg">
                <Camera className="w-8 h-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight">Deportes GT</h1>
                <p className="text-xs text-blue-100">Tu fuente deportiva en Guatemala</p>
              </div>
            </div>
            
            <div className="hidden md:flex items-center space-x-4">
              {isAdmin ? (
                <>
                  <button
                    onClick={() => setShowAddArticle(true)}
                    className="bg-green-500 hover:bg-green-600 px-4 py-2 rounded-lg font-medium transition flex items-center space-x-2"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Nueva Noticia</span>
                  </button>
                  <button
                    onClick={() => setIsAdmin(false)}
                    className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg font-medium transition flex items-center space-x-2"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Salir</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setShowLogin(true)}
                  className="bg-white text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg font-medium transition flex items-center space-x-2"
                >
                  <LogIn className="w-5 h-5" />
                  <span>Admin</span>
                </button>
              )}
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:bg-blue-700 rounded-lg transition"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div className="md:hidden pb-4 space-y-2">
              {isAdmin ? (
                <>
                  <button
                    onClick={() => { setShowAddArticle(true); setMobileMenuOpen(false); }}
                    className="w-full bg-green-500 hover:bg-green-600 px-4 py-2 rounded-lg font-medium transition flex items-center justify-center space-x-2"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Nueva Noticia</span>
                  </button>
                  <button
                    onClick={() => { setIsAdmin(false); setMobileMenuOpen(false); }}
                    className="w-full bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg font-medium transition flex items-center justify-center space-x-2"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Salir</span>
                  </button>
                </>
              ) : (
                <button
                  onClick={() => { setShowLogin(true); setMobileMenuOpen(false); }}
                  className="w-full bg-white text-blue-600 hover:bg-blue-50 px-4 py-2 rounded-lg font-medium transition flex items-center justify-center space-x-2"
                >
                  <LogIn className="w-5 h-5" />
                  <span>Admin</span>
                </button>
              )}
            </div>
          )}
        </div>
      </header>

      {/* Categories Filter */}
      <div className="bg-white shadow-md sticky top-[88px] md:top-[76px] z-30">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-thin">
            {categories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full font-medium whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? `${cat.color} text-white shadow-lg scale-105`
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {filteredArticles.length === 0 ? (
          <div className="text-center py-16">
            <Camera className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-xl text-gray-600">No hay noticias en esta categoría</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map(article => (
              <article
                key={article.id}
                className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1"
              >
                <div className="relative h-48 overflow-hidden">
                  {article.image ? (
                    <img
                      src={article.image}
                      alt={article.title}
                      className="w-full h-full object-cover transform hover:scale-110 transition duration-500"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                      <Camera className="w-16 h-16 text-gray-400" />
                    </div>
                  )}
                  <div className={`absolute top-3 left-3 ${getCategoryColor(article.category)} text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg`}>
                    {getCategoryName(article.category)}
                  </div>
                </div>
                
                <div className="p-5">
                  <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2 hover:text-blue-600 transition">
                    {article.title}
                  </h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                    {article.content}
                  </p>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                    <span className="font-medium">{article.author}</span>
                    <span>{formatDate(article.timestamp)}</span>
                  </div>

                  {isAdmin && (
                    <div className="flex space-x-2 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => setEditingArticle(article)}
                        className="flex-1 bg-blue-500 hover:bg-blue-600 text-white px-3 py-2 rounded-lg transition flex items-center justify-center space-x-1"
                      >
                        <Edit2 className="w-4 h-4" />
                        <span>Editar</span>
                      </button>
                      <button
                        onClick={() => handleDeleteArticle(article.id)}
                        className="flex-1 bg-red-500 hover:bg-red-600 text-white px-3 py-2 rounded-lg transition flex items-center justify-center space-x-1"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Eliminar</span>
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Login Modal */}
      {showLogin && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-2xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Acceso Administrativo</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Usuario</label>
                <input
                  type="text"
                  value={credentials.username}
                  onChange={(e) => setCredentials({ ...credentials, username: e.target.value })}
                  onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contraseña</label>
                <input
                  type="password"
                  value={credentials.password}
                  onChange={(e) => setCredentials({ ...credentials, password: e.target.value })}
                  onKeyPress={(e) => e.key === 'Enter' && handleLogin()}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => setShowLogin(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleLogin}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Ingresar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Article Modal */}
      {(showAddArticle || editingArticle) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl p-8 max-w-2xl w-full my-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              {editingArticle ? 'Editar Noticia' : 'Nueva Noticia'}
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Título *</label>
                <input
                  type="text"
                  value={editingArticle ? editingArticle.title : newArticle.title}
                  onChange={(e) => editingArticle 
                    ? setEditingArticle({ ...editingArticle, title: e.target.value })
                    : setNewArticle({ ...newArticle, title: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Categoría</label>
                <select
                  value={editingArticle ? editingArticle.category : newArticle.category}
                  onChange={(e) => editingArticle
                    ? setEditingArticle({ ...editingArticle, category: e.target.value })
                    : setNewArticle({ ...newArticle, category: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {categories.filter(c => c.id !== 'todas').map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Contenido *</label>
                <textarea
                  value={editingArticle ? editingArticle.content : newArticle.content}
                  onChange={(e) => editingArticle
                    ? setEditingArticle({ ...editingArticle, content: e.target.value })
                    : setNewArticle({ ...newArticle, content: e.target.value })
                  }
                  rows="6"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Autor</label>
                <input
                  type="text"
                  value={editingArticle ? editingArticle.author : newArticle.author}
                  onChange={(e) => editingArticle
                    ? setEditingArticle({ ...editingArticle, author: e.target.value })
                    : setNewArticle({ ...newArticle, author: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Imagen</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, !!editingArticle)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {((editingArticle && editingArticle.image) || newArticle.image) && (
                  <img
                    src={editingArticle ? editingArticle.image : newArticle.image}
                    alt="Preview"
                    className="mt-3 w-full h-48 object-cover rounded-lg"
                  />
                )}
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  onClick={() => {
                    setShowAddArticle(false);
                    setEditingArticle(null);
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={editingArticle ? handleEditArticle : handleAddArticle}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  {editingArticle ? 'Actualizar' : 'Publicar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="bg-gradient-to-r from-blue-800 to-blue-900 text-white mt-16">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <Camera className="w-8 h-8" />
              <h3 className="text-2xl font-bold">Deportes GT</h3>
            </div>
            <p className="text-blue-200 mb-4">La mejor cobertura deportiva de Guatemala</p>
            <p className="text-sm text-blue-300">
              © 2024 Deportes GT. Todos los derechos reservados.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default DeportesGT;