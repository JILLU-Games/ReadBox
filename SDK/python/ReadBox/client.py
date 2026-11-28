"""Independent synchronous client with all six v1 operations."""
from .config import Config
from .engine import _Engine
from .domains import Domains
from .mailboxes import Mailboxes
from .messages import Messages
from .usage import Usage
from .exceptions import ConfigurationError, ValidationError


class ReadBoxClient:
    def __init__(self, config: Config | None = None, *, base_url: str | None = None,
                 api_key: str | None = None):
        if config is not None:
            if not isinstance(config, Config) or base_url is not None or api_key is not None:
                raise ConfigurationError()
        else:
            overrides = {}
            if base_url is not None:
                overrides["base_url"] = base_url
            if api_key is not None:
                overrides["api_key"] = api_key
            config = Config.from_env(**overrides)
        self._config = config
        self._engine = _Engine(config)
        self._closed = False
        self.domains = Domains(self._engine)
        self.mailboxes = Mailboxes(self._engine)
        self.messages = Messages(self._engine)
        self.usage = Usage(self._engine)

    @property
    def config(self):
        return self._config

    def close(self):
        if not self._closed:
            self._engine.close()
            self._closed = True

    def __enter__(self):
        if self._closed:
            raise ValidationError()
        return self

    def __exit__(self, exc_type, exc_value, traceback):
        self.close()
