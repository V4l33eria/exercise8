export default class Card {
    constructor(data, templateSelector, { handleCardClick, handleLikeClick, handleEditClick, handleDeleteClick }) {
        this._data = data;
        this._templateSelector = templateSelector;
        this._handleCardClick = handleCardClick;
        this._handleLikeClick = handleLikeClick;
        this._handleEditClick = handleEditClick;
        this._handleDeleteClick = handleDeleteClick;
    }

    _getTemplate() {
        return document
            .querySelector(this._templateSelector)
            .content.querySelector('.card')
            .cloneNode(true);
    }

    _setEventListeners() {
        this._cardImage.addEventListener('click', () => {
            this._handleCardClick(this._data);
        });

        this._likeButton.addEventListener('click', (evt) => {
            evt.stopPropagation();
            this._handleLikeClick(this);
        });

        this._editButton.addEventListener('click', (evt) => {
            evt.stopPropagation();
            this._handleEditClick(this);
        });

        this._deleteButton.addEventListener('click', (evt) => {
            evt.stopPropagation();
            this._handleDeleteClick(this);
        });
    }

    getData() {
        return this._data;
    }

    // Se conserva el mismo objeto para que el popup siga reconociendo el post
    update(data) {
        Object.assign(this._data, data);
        this._render();
    }

    setBusy(isBusy) {
        this._likeButton.disabled = isBusy;
        this._editButton.disabled = isBusy;
        this._deleteButton.disabled = isBusy;
    }

    remove() {
        this._element.remove();
        this._element = null;
    }

    _render() {
        if (!this._element) return;
        this._element.querySelector('.card__title').textContent = this._data.title;
        this._element.querySelector('.card__description').textContent = this._data.description;
        this._cardImage.src = this._data.link;
        this._cardImage.alt = this._data.title;
        this._likesCount.textContent = this._data.likes;
        this._likeButton.classList.toggle('card__button_like_active', Boolean(this._data.liked));
    }

    generateCard() {
        this._element = this._getTemplate();
        this._cardImage = this._element.querySelector('.card__image');
        this._likeButton = this._element.querySelector('.card__button_like');
        this._editButton = this._element.querySelector('.card__button_edit');
        this._deleteButton = this._element.querySelector('.card__button_delete');
        this._likesCount = this._element.querySelector('.card__likes-count');

        this._render();
        this._setEventListeners();

        return this._element;
    }
}
