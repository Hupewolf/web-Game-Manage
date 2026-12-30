import { API_BASE } from "../../share/accountApi.js";
import { TUTORIAL_DEFAULTS } from "../../share/tutorial.js";

const form = document.getElementById("register-form");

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

    const name = document.getElementById("name").value.trim();
    const mssv = document.getElementById("mssv").value.trim();
    const password = document.getElementById("password").value;
    const button = form.querySelector("button");

    if (!name) {
        alert("Vui lòng nhập tên!");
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

