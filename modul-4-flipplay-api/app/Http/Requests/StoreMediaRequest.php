<?php

namespace App\Http\Requests;

use App\Models\Media;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\In;

class StoreMediaRequest extends FormRequest
{
    
    public function authorize(): bool
    {
        return true;
    }

    
    public function rules(): array
    {
        return [
            'type' => ['required', 'string', Rule::in(Media::TYPES)],
            'title' => ['required', 'string', 'max:255', 'unique:media,title'],
            'genre' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:5000'],
            'cover_url' => ['nullable', 'url', 'max:2048'],
        ];
    }
}
