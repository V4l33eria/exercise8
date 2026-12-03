import Popup from './Popup.js';

export default class PopupWithImage extends Popup {
    constructor(popupSelector, handleAddComment) {
        super(popupSelector);
        this._handleAddComment = handleAddComment;
        this._image = this._popup.querySelector('.popup__image');
        this._title = this._popup.querySelector('.popup__card-title');
        this._description = this._popup.querySelector('.popup__card-description');
        this._reactionsCount = this._popup.querySelector('.popup__reactions-count');
        this._commentsList = this._popup.querySelector('.popup__comments-list');
        this._commentForm = this._popup.querySelector('.popup__comment-form');
        this._commentInput = this._popup.querySelector('.popup__comment-input');
        this._member = null;
        this._commentButton = this._popup.querySelector('.popup__comment-send');
    }

    open(member) {
        this._member = member;
        if (!this._member.comments) {
            this._member.comments = [];
        }

        this._image.src = member.link;
        this._image.alt = member.title;
        this._title.textContent = member.title;
        this._description.textContent = member.description;
        this._reactionsCount.textContent = member.likes;
        this._renderComments();
        this._commentForm.reset();
        this._commentValidator?.resetValidation();

        super.open();
    }

    close() {
        super.close();
        this._member = null;
    }

    // ¿Este popup está mostrando ahora este post?
    isShowing(member) {
        return this._member === member;
    }

    setValidator(validator) {
        this._commentValidator = validator;
    }

    // Sincroniza el contador cuando se da like desde la tarjeta
    updateLikes(likes) {
        this._reactionsCount.textContent = likes;
    }

    _renderComments() {
        this._commentsList.innerHTML = '';

        if (this._member.comments.length === 0) {
            const empty = document.createElement('li');
            empty.className = 'popup__comments-empty';
            empty.textContent = 'Sé el primer fan en comentar ✦';
            this._commentsList.append(empty);
            return;
        }

        this._member.comments.forEach((text) => this._addCommentToList(text));
    }

    _addCommentToList(text) {
        const item = document.createElement('li');
        item.className = 'popup__comments-item';
        item.textContent = text; // textContent evita inyectar HTML
        this._commentsList.append(item);
    }

    setEventListeners() {
        super.setEventListeners();

        this._commentForm.addEventListener('submit', (evt) => {
            evt.preventDefault();

            const text = this._commentInput.value.trim();
            const member = this._member;
            if (!member || this._commentButton.disabled) return;
            if (this._commentValidator ? !this._commentValidator.validate() : !text) return;

            this._commentButton.disabled = true;

            // El comentario se muestra solo cuando la API confirma que se guardó
            this._handleAddComment(member, text)
                .then(() => {
                    if (this._member !== member) return;
                    this._renderComments();
                    this._commentForm.reset();
                    this._commentValidator?.resetValidation();
                })
                .catch((err) => {
                    console.error(err);
                    alert('No se pudo guardar el comentario.');
                    this._commentValidator?.toggleButton();
                });
        });
    }
}
