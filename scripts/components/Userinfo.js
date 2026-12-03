class UserInfo {
    constructor(selector) {
        this._element = document.querySelector(selector);
        this._name = this._element.querySelector('.User-info__name');
        this._description = this._element.querySelector('.User-info__description');
        this._avatar = this._element.querySelector('.User-info__avatar');
        // Lo que ya está en el HTML sirve de valor inicial
        this._data = {
            name: this._name.textContent.trim(),
            description: this._description.textContent.trim(),
            avatar: this._avatar.getAttribute('src')
        };
    }

    getUserInfo() {
        return { ...this._data };
    }

    setUserInfo({ name, description, avatar }) {
        this._data = {
            name: name ?? this._data.name,
            description: description ?? this._data.description,
            avatar: avatar || this._data.avatar
        };
        this._name.textContent = this._data.name;
        this._description.textContent = this._data.description;
        this._avatar.src = this._data.avatar;
        this._avatar.alt = `Foto de perfil de ${this._data.name}`;
    }
}

export default UserInfo;
