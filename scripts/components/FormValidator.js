// Valida un formulario antes de enviarlo, para no hacer llamadas inútiles a la API.
// Reglas leídas del HTML: required, minlength, maxlength, data-type="image-url"
// y, para archivos, accept="image/*" con data-max-mb.
export default class FormValidator {
    constructor(formElement) {
        this._form = formElement;
        this._inputList = Array.from(formElement.querySelectorAll('input'));
        this._submitButton = formElement.querySelector('[type="submit"]');
    }

    enableValidation() {
        this._form.setAttribute('novalidate', '');

        this._inputList.forEach((input) => {
            const error = document.createElement('span');
            error.className = 'form__error';
            error.setAttribute('aria-live', 'polite');
            input.after(error);
            input._errorElement = error;

            const eventName = input.type === 'file' ? 'change' : 'input';
            input.addEventListener(eventName, () => {
                this._checkInput(input);
                this.toggleButton();
            });
        });

        this.toggleButton();
    }

    // Devuelve el mensaje de error del campo, o '' si es válido
    _getErrorMessage(input) {
        if (input.type === 'file') {
            const file = input.files[0];
            if (!file) return '';
            if (!file.type.startsWith('image/')) return 'El archivo debe ser una imagen.';
            const maxMb = Number(input.dataset.maxMb || 5);
            if (file.size > maxMb * 1024 * 1024) return `La imagen no debe pasar de ${maxMb} MB.`;
            return '';
        }

        const value = input.value.trim();

        if (!value) {
            return input.required ? 'Este campo es obligatorio.' : '';
        }
        if (input.minLength > 0 && value.length < input.minLength) {
            return `Escribe al menos ${input.minLength} caracteres.`;
        }
        if (input.maxLength > 0 && value.length > input.maxLength) {
            return `Máximo ${input.maxLength} caracteres.`;
        }
        if (input.dataset.type === 'image-url' && !this._isImageUrl(value)) {
            return 'Usa un enlace que empiece con http://, https:// o ./images/';
        }
        return '';
    }

    _isImageUrl(value) {
        if (/\s/.test(value)) return false;
        if (value.startsWith('./images/')) return value.length > './images/'.length;
        try {
            return ['http:', 'https:'].includes(new URL(value).protocol);
        } catch {
            return false;
        }
    }

    _checkInput(input) {
        const message = this._getErrorMessage(input);
        input._errorElement.textContent = message;
        input.classList.toggle('form__input_invalid', Boolean(message));
    }

    isValid() {
        return this._inputList.every((input) => !this._getErrorMessage(input));
    }

    // Revisa todos los campos, muestra los errores y dice si se puede enviar
    validate() {
        this._inputList.forEach((input) => this._checkInput(input));
        this.toggleButton();
        return this.isValid();
    }

    toggleButton() {
        this._submitButton.disabled = !this.isValid();
    }

    // Limpia los errores; llamar al abrir el formulario, después de rellenarlo
    resetValidation() {
        this._inputList.forEach((input) => {
            input._errorElement.textContent = '';
            input.classList.remove('form__input_invalid');
        });
        this.toggleButton();
    }
}
