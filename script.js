
(function () {
    "use strict";

    const KEY = window.PKEY || "hema-portfolio-content-v1";
    const content = document.getElementById("content");
    const editButton = document.getElementById("edit");
    const resetButton = document.getElementById("reset");

    if (!content) {
        console.error("Portfolio content element not found.");
        return;
    }

    let timer;
    let photoElement = null;

    // Local storage functions
    function lsGet(key) {
        try {
            return localStorage.getItem(key);
        } catch (error) {
            return null;
        }
    }

    function lsSet(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (error) {
            console.error("Unable to save portfolio changes.", error);
        }
    }

    function lsDel(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.error("Unable to reset portfolio.", error);
        }
    }

    // Restore saved portfolio content
    const saved = lsGet(KEY);

    if (saved) {
        content.innerHTML = saved;
    }

    // Update list styles
    function mark() {
        content.querySelectorAll(".lst").forEach(function (list) {
            list.classList.toggle("single", list.children.length < 2);
        });
    }

    // Enable or disable editing
    function setEdit(on) {
        document.body.classList.toggle("editing", on);

        content.querySelectorAll(".ed").forEach(function (element) {
            if (on) {
                element.setAttribute("contenteditable", "true");
            } else {
                element.removeAttribute("contenteditable");
            }
        });

        if (editButton) {
            editButton.textContent = on ? "Done" : "Edit page";
        }

        mark();
    }

    // Save changes automatically
    function save() {
        clearTimeout(timer);

        timer = setTimeout(function () {
            const copy = content.cloneNode(true);

            copy.querySelectorAll("[contenteditable]").forEach(function (element) {
                element.removeAttribute("contenteditable");
            });

            lsSet(KEY, copy.innerHTML);
        }, 300);
    }

    // Create hidden photo upload input
    const fileInput = document.createElement("input");

    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.style.display = "none";

    document.body.appendChild(fileInput);

    // Handle profile photo upload
    fileInput.addEventListener("change", function () {
        const file = fileInput.files[0];

        if (!file || !photoElement) return;

        const reader = new FileReader();

        reader.onload = function () {
            const image = new Image();

            image.onload = function () {
                const scale = Math.min(
                    1,
                    520 / Math.max(image.width, image.height)
                );

                const canvas = document.createElement("canvas");

                canvas.width = image.width * scale;
                canvas.height = image.height * scale;

                canvas.getContext("2d").drawImage(
                    image,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                const imageElement = photoElement.querySelector("img");

                if (imageElement) {
                    imageElement.src = canvas.toDataURL("image/jpeg", 0.82);
                    photoElement.classList.add("has");
                    save();
                }
            };

            image.src = reader.result;
        };

        reader.readAsDataURL(file);
        fileInput.value = "";
    });

    // Edit button
    if (editButton) {
        editButton.addEventListener("click", function () {
            const editing = !document.body.classList.contains("editing");

            setEdit(editing);

            if (!editing) {
                save();
            }
        });
    }

    // Reset button
    if (resetButton) {
        resetButton.addEventListener("click", function () {
            if (confirm("Reset the page to the original text?")) {
                lsDel(KEY);
                location.reload();
            }
        });
    }

    // Save whenever content changes
    content.addEventListener("input", save);

    // Handle clicks inside portfolio
    content.addEventListener("click", function (event) {

        // Add new list item
        const addButton = event.target.closest(".add");

        if (addButton) {
            const list = content.querySelector(
                addButton.getAttribute("data-add")
            );

            if (!list || !list.lastElementChild) return;

            const newItem = list.lastElementChild.cloneNode(true);

            newItem.querySelectorAll(".ed").forEach(function (element) {
                element.setAttribute("contenteditable", "true");
            });

            list.appendChild(newItem);

            mark();
            save();
            return;
        }

        if (!document.body.classList.contains("editing")) return;

        // Upload profile photo
        const photo = event.target.closest(".photo");

        if (photo) {
            photoElement = photo;
            fileInput.click();
            return;
        }

        // Remove list item
        const removeButton = event.target.closest(".rm");

        if (removeButton) {
            const item = removeButton.parentElement;

            if (item.parentElement.children.length > 1) {
                item.remove();
                mark();
                save();
            }

            return;
        }

        // Edit links
        const link = event.target.closest("a");

        if (link) {
            const href = link.getAttribute("href") || "";

            if (href.startsWith("#") && href.length > 1) {
                return;
            }

            event.preventDefault();

            const address = prompt(
                "Link address (https://... or mailto:...)",
                href === "#" ? "" : href
            );

            if (address !== null && address.trim()) {
                link.setAttribute("href", address.trim());
                save();
            }
        }
    });

    mark();

})();

// Contact form functionality
const portfolioContent = document.getElementById("content");

if (portfolioContent) {
    portfolioContent.addEventListener("submit", function (event) {
        event.preventDefault();

        const getValue = function (id) {
            const element = document.getElementById(id);
            return element ? element.value : "";
        };

        const name = getValue("fm");
        const email = getValue("fe");
        const message = getValue("fn");

        const subject = encodeURIComponent("Portfolio message");

        const body = encodeURIComponent(
            message + "\n\n" +
            name +
            (email ? " (" + email + ")" : "")
        );

        window.location.href =
            "mailto:hemajagadeesh468@gmail.com?subject=" +
            subject + "&body=" + body;
    });
}
