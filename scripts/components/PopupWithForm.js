import Popup from './Popup.js';

export default class PopupWithForm extends Popup {
    // handleFormSubmit puede devolver una promesa; el popup se cierra solo si se cumple
    constructor(popupSelector, handleFormSubmit) {
        super(popupSelector);
        this._handleFormSubmit = handleFormSubmit;
        this._form = this._popup.querySelector('form');
        this._inputList = this._form.querySelectorAll('input');
        this._submitButton = this._form.querySelector('[type="submit"]');
        this._buttonText = this._submitButton.textContent;
        this._isSaving = false;
        this._session = 0;

        this._error = document.createElement('p');
        this._error.className = 'form__submit-error';
        this._error.setAttribute('role', 'alert');
        this._form.append(this._error);
    }

    // Devuelve un objeto { nombreDelInput: valor }; en archivos, el File o null
    _getInputValues() {
        const values = {};
        this._inputList.forEach((input) => {
            values[input.name] = input.type === 'file'
                ? input.files[0] || null
                : input.value.trim();
        });
        return values;
    }

    // Rellena los inputs, por ejemplo con los datos actuales del usuario
    setInputValues(data) {
        this._inputList.forEach((input) => {
            if (input.type !== 'file' && data[input.name] !== undefined) {
                input.value = data[input.name];
            }
        });
    }

    setTexts(title, buttonText) {
        this._popup.querySelector('.popup__title h1').textContent = title;
        this._buttonText = buttonText;
        this._submitButton.textContent = buttonText;
    }

    setValidator(validator) {
        this._validator = validator;
    }

    setEventListeners() {
        super.setEventListeners();

        this._form.addEventListener('submit', (evt) => {
            evt.preventDefault();
            // Evita envíos dobles o inválidos
            if (this._isSaving) return;
            // Con datos inválidos no se llama a la API
            if (this._validator && !this._validator.validate()) return;

            const session = this._session;
            this._isSaving = true;
            this._submitButton.disabled = true;
            this._submitButton.textContent = 'Guardando...';
            this._error.textContent = '';

            Promise.resolve()
                .then(() => this._handleFormSubmit(this._getInputValues()))
                .then(() => {
                    // No cerrar si el usuario ya cerró y abrió otro formulario
                    if (session === this._session) this.close();
                })
                .catch((err) => {
                    console.error(err);
                    if (session === this._session) {
                        this._error.textContent = 'No se pudo guardar. Inténtalo de nuevo.';
                    }
                })
                .finally(() => {
                    this._isSaving = false;
                    this._submitButton.textContent = this._buttonText;
                    if (this._validator) this._validator.toggleButton();
                    else this._submitButton.disabled = false;
                });
        });
    }

    close() {
        super.close();
        this._session += 1;
        this._form.reset();
        this._error.textContent = '';
    }
}
