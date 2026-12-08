<?php

namespace App\Modules\Treinamento\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Treinamento\Models\Categoria;
use App\Modules\Treinamento\Models\Subcategoria;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CategoriaController extends Controller
{
    public function index(): Response
    {
        $categorias = Categoria::with('subcategorias')->orderBy('nome_categoria')->get();

        return Inertia::render('Categorias/Index', [
            'categorias' => $categorias,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'nome_categoria' => 'required|string|max:150|unique:categorias',
        ]);

        Categoria::create(['nome_categoria' => $request->nome_categoria]);

        return redirect()->route('categorias.index');
    }

    public function update(Request $request, Categoria $categoria): RedirectResponse
    {
        $request->validate([
            'nome_categoria' => 'required|string|max:150|unique:categorias,nome_categoria,' . $categoria->id,
        ]);

        $categoria->update(['nome_categoria' => $request->nome_categoria]);

        return redirect()->route('categorias.index');
    }

    public function destroy(Categoria $categoria): RedirectResponse
    {
        $categoria->delete();

        return redirect()->route('categorias.index');
    }

    public function storeSubcategoria(Request $request, Categoria $categoria): RedirectResponse
    {
        $request->validate([
            'nome_subcategoria' => 'required|string|max:150',
        ]);

        $categoria->subcategorias()->create([
            'nome_subcategoria' => $request->nome_subcategoria,
        ]);

        return redirect()->route('categorias.index');
    }

    public function updateSubcategoria(Request $request, Subcategoria $subcategoria): RedirectResponse
    {
        $request->validate([
            'nome_subcategoria' => 'required|string|max:150',
        ]);

        $subcategoria->update(['nome_subcategoria' => $request->nome_subcategoria]);

        return redirect()->route('categorias.index');
    }

    public function destroySubcategoria(Subcategoria $subcategoria): RedirectResponse
    {
        $subcategoria->delete();

        return redirect()->route('categorias.index');
    }
}
