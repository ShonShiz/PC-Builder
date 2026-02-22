// public/script.js
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('pcForm');
    const loadingDiv = document.getElementById('loading');
    const resultDiv = document.getElementById('result');
    const recommendationPre = document.getElementById('recommendation');

    form.addEventListener('submit', async function(event) {
        event.preventDefault();

        const budget = document.getElementById('budget').value.trim();
        const purpose = document.getElementById('purpose').value;
        const country = document.getElementById('country').value.trim();

        if (!budget || !purpose || !country) {
            alert('Заполните все поля!');
            return;
        }

        // Формируем промпт
        const prompt = `<s>[INST] Ты — эксперт по сборке компьютеров. 
Пользователь хочет собрать ПК для ${purpose} с бюджетом ${budget} условных единиц. 
Страна: ${country}. 
Предложи конкретные модели комплектующих: процессор, видеокарта, материнская плата, ОЗУ, накопитель, блок питания, корпус. 
Дай краткое пояснение, почему такой выбор. Не указывай реальные цены, только модели. 
Ответ оформи в виде списка. [/INST]`;

        loadingDiv.style.display = 'block';
        resultDiv.style.display = 'none';
        recommendationPre.innerText = '';

        try {
            // Отправляем запрос НА СВОЙ ПРОКСИ (не напрямую в Hugging Face)
            const response = await fetch('/api/proxy', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ prompt })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || `HTTP error ${response.status}`);
            }

            const data = await response.json();
            
            // Hugging Face возвращает массив с generated_text
            let generatedText = '';
            if (Array.isArray(data) && data[0]?.generated_text) {
                generatedText = data[0].generated_text;
            } else if (data.generated_text) {
                generatedText = data.generated_text;
            } else {
                generatedText = 'Не удалось получить ответ от модели.';
            }

            recommendationPre.innerText = generatedText.trim();
            resultDiv.style.display = 'block';
        } catch (error) {
            alert('Ошибка: ' + error.message);
            console.error(error);
        } finally {
            loadingDiv.style.display = 'none';
        }
    });
});