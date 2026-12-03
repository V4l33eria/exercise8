import { BASE_URL, USER_PATH } from './utils/config.js';
import Api from './utils/Api.js';
import Card from './scripts/components/card.js';
import FormValidator from './scripts/components/FormValidator.js';
import PopupWithForm from './scripts/components/PopupWithForm.js';
import PopupWithImage from './scripts/components/PopupWithImage.js';
import UserInfo from './scripts/components/Userinfo.js';

const api = new Api(BASE_URL, USER_PATH);
const userInfo = new UserInfo('.top__container');
const container = document.querySelector('.container');
const statusMessage = document.querySelector('.content__status');

// ---------- Validación ----------
const createValidator = (selector) => {
    const validator = new FormValidator(document.querySelector(selector));
    validator.enableValidation();
    return validator;
};

const userValidator = createValidator('.popup_edit .form');
const cardValidator = createValidator('#form-play');
const commentValidator = createValidator('#comment-form');

// ---------- Guardado de posts ----------
// Completa los campos que falten en un registro de la API
function normalizeCard(data) {
    return {
        ...data,
        title: String(data.title || data.name || 'Sin título'),
        link: data.link || './images/portada.png',
        description: String(data.description || ''),
        likes: Number(data.likes) || 0,
        liked: data.liked === true,
        comments: Array.isArray(data.comments) ? data.comments : []
    };
}

// Las escrituras de un mismo post van en fila, para que un PUT no pise a otro
const queues = new WeakMap();

function saveCard(data, getChanges) {
    const previous = queues.get(data) || Promise.resolve();

    const next = previous
        .catch(() => {})
        .then(() => api.updateCard(data.id, { ...data, ...getChanges(data) }))
        .then((saved) => {
            Object.assign(data, normalizeCard(saved));
            return data;
        });

    queues.set(data, next);
    return next;
}

// ---------- Ver post y comentarios ----------
const viewPopup = new PopupWithImage('.popup_view', (data, text) =>
    saveCard(data, (current) => ({ comments: [...(current.comments || []), text] }))
);
viewPopup.setValidator(commentValidator);
viewPopup.setEventListeners();

// ---------- Crear y editar posts ----------
let editingCard = null; // null = se está creando un post nuevo

const cardPopup = new PopupWithForm('.popup_card', ({ title, link, description }) => {
    const card = editingCard;
    const values = { title, link, description };

    if (!card) {
        return api
            .createCard({ ...values, likes: 0, liked: false, comments: [] })
            .then((data) => renderCard(data));
    }

    // Sin cambios no hay llamada a la API
    const data = card.getData();
    if (Object.keys(values).every((key) => values[key] === data[key])) return;

    return saveCard(data, () => values).then((saved) => card.update(saved));
});
cardPopup.setValidator(cardValidator);
cardPopup.setEventListeners();

function openCardForm(card = null) {
    editingCard = card;
    cardPopup.close(); // limpia el formulario

    if (card) {
        cardPopup.setTexts('Editar Post', 'Guardar');
        cardPopup.setInputValues(card.getData());
    } else {
        cardPopup.setTexts('Agregar Post', 'Agregar');
    }

    cardValidator.resetValidation();
    cardPopup.open();
}

// ---------- Tarjetas ----------
function handleLike(card) {
    card.setBusy(true);

    saveCard(card.getData(), (current) => ({
        liked: !current.liked,
        likes: Math.max(0, (Number(current.likes) || 0) + (current.liked ? -1 : 1))
    }))
        .then((saved) => {
            card.update(saved);
            if (viewPopup.isShowing(card.getData())) viewPopup.updateLikes(saved.likes);
        })
        .catch((err) => {
            console.error(err);
            alert('No se pudo guardar tu reacción.');
        })
        .finally(() => card.setBusy(false));
}

function handleDelete(card) {
    if (!confirm(`¿Eliminar "${card.getData().title}"?`)) return;

    card.setBusy(true);

    api.deleteCard(card.getData().id)
        .then(() => card.remove())
        .catch((err) => {
            console.error(err);
            card.setBusy(false);
            alert('No se pudo eliminar el post.');
        });
}

// Los posts más nuevos quedan primero
function renderCard(record) {
    const data = normalizeCard(record);

    const card = new Card(data, '#card-template', {
        handleCardClick: (cardData) => viewPopup.open(cardData),
        handleLikeClick: handleLike,
        handleEditClick: openCardForm,
        handleDeleteClick: handleDelete
    });

    container.prepend(card.generateCard());
}

// ---------- Usuario y foto de perfil ----------
// Reduce la imagen a 320 px y la convierte en texto (data URL) para guardarla en la API
async function fileToAvatar(file) {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 320 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));

    const context = canvas.getContext('2d');
    context.fillStyle = '#fff'; // JPEG no tiene transparencia
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    return canvas.toDataURL('image/jpeg', 0.85);
}

const userPopup = new PopupWithForm('.popup_edit', async ({ name, description, avatar, avatarFile }) => {
    const current = userInfo.getUserInfo();
    // Si hay archivo y enlace, gana el archivo
    const newAvatar = avatarFile ? await fileToAvatar(avatarFile) : avatar || current.avatar;
    const values = { name, description, avatar: newAvatar };

    if (Object.keys(values).every((key) => values[key] === current[key])) return;

    const saved = await api.updateUser(values);
    userInfo.setUserInfo(saved);
});
userPopup.setValidator(userValidator);
userPopup.setEventListeners();

document.querySelector('.user-info__button_edit').addEventListener('click', () => {
    userPopup.close();
    const { name, description } = userInfo.getUserInfo();
    userPopup.setInputValues({ name, description }); // la foto vacía = conservar la actual
    userValidator.resetValidation();
    userPopup.open();
});

document.querySelector('.top_button').addEventListener('click', () => openCardForm());

// ---------- Carga inicial ----------
api.getUser()
    .then((user) => userInfo.setUserInfo(user))
    .catch((err) => console.error('No se pudo cargar el usuario', err));

api.getCards()
    .then((cards) => cards.forEach(renderCard))
    .catch((err) => {
        console.error(err);
        statusMessage.textContent = 'No se pudieron cargar los posts. Revisa que la API esté encendida.';
    });
