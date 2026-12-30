import { API_BASE } from "../../share/accountApi.js";
import { TUTORIAL_DEFAULTS } from "../../share/tutorial.js";

const form = document.getElementById("register-form");

// Tên: 2-30 ký tự, chữ (có dấu), số, khoảng trắng. MSSV: đúng 8 số
const NAME_REGEX = /^[\p{L}\p{M}\p{N} ]{2,30}$/u;
const MSSV_REGEX = /^\d{8}$/;
// Mật khẩu: ít nhất 6 ký tự, không có khoảng trắng
const PASSWORD_REGEX = /^\S{6,}$/;

// Kiểm tra MSSV đã có trên API chưa
async function isMssvTaken(mssv) {
    const res = await fetch(API_BASE, { cache: "no-store" });
    if (!res.ok) throw new Error("Không tải được danh sách tài khoản");
    const users = await res.json();
    return users.some((u) => u.mssv === mssv);
}

// Gửi tài khoản mới lên API
async function createAccount({ name, mssv, password }) {
    const newUser = {
        name,
        mssv,
        password,
        role: "csv",
        level: 0,
        tier: "Tân thủ",
        exp: { current: 0, max: 20000 },
        values: { coin: 0, hungry: 60, thirsty: 45, stress: 30, items: [] },
        lifespan: { years: 1, months: 0 },
        contribution: { current: 0, max: 100 },
        inbox: [],
        ...TUTORIAL_DEFAULTS,
        transactions: [],
    };

    const res = await fetch(API_BASE, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newUser),
    });
    if (!res.ok) throw new Error("Không tạo được tài khoản");
    return res.json();
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("name").value.trim().replace(/\s+/g, " ").normalize("NFC");
    const mssv = document.getElementById("mssv").value.trim();
    const password = document.getElementById("password").value;
    const button = form.querySelector("button");

    if (!NAME_REGEX.test(name)) {
        alert("Tên dài 2-30 ký tự, chỉ gồm chữ, số và khoảng trắng!");
        return;
    }
    if (!MSSV_REGEX.test(mssv)) {
        alert("MSSV phải gồm đúng 8 chữ số!");
        return;
    }
    if (!PASSWORD_REGEX.test(password)) {
        alert("Mật khẩu ít nhất 6 ký tự và không có khoảng trắng!");
        return;
    }

    button.disabled = true;

    try {
        if (await isMssvTaken(mssv)) {
            alert("MSSV này đã có tài khoản!");
            return;
        }
        await createAccount({ name, mssv, password });
        alert("Tạo tài khoản thành công!");
        location.href = "../login/login.html";
    } catch (error) {
        console.error(error);
        alert(error.message);
    } finally {
        button.disabled = false;
    }
});

